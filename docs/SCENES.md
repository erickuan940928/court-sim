# SCENES：場景、人物、素材

## S1 座標與刑事法庭（scene: `court`）

單位公尺，Y 向上。原點在欄杆中央的活動門；**法檯在 −Z，旁聽區在 +Z**。
從旁聽席面向法官時，右手邊是 +X。**檢察官在 +X，辯護人與被告在 −X。**
注意：玩家坐在法檯上往外看時左右相反——檢察官在玩家的**左手邊**，被告在**右手邊**。做完鏡位後務必確認沒有左右顛倒。

房間：寬 11（X −5.5～5.5）、深 17（Z −10～7）、高 3.6。

尺寸基準（2026-12-24 用實際角色量過）：桌面頂高 0.75、椅面高 0.47；法檯上的東西再加 0.4。**坐在桌後的人，原點到桌子近緣固定 0.2**，手才會剛好放在桌面上；起立時留在原位，不用移動。

| 物件 | 位置 | 說明 |
|---|---|---|
| 法檯平台 | X −4～4，Z −9.6～−7.0，高 0.4 | 法定 0.25～0.5 |
| 法檯桌 | 中心 (0, 0.4, −7.3)，長 7.6、深 0.75 | 木質，正面有飾板；桌面有木質職稱名牌、麥克風；審判長位置放木質法槌與槌座；螢幕低矮斜放在每位法官側邊，不可擋在正前方 |
| 審判長 | (0, 0.4, −7.88) | 面向 +Z |
| 法官 | (∓1.7, 0.4, −7.88) | 莊惟中 −X、葉沛琪 +X |
| 書記官、庭內通譯 | (−0.7, 0, −6.2)、(0.7, 0, −6.2) | 同一張桌，中心 (0, 0, −5.65)，長 2.8、深 0.65，**面向旁聽區**；螢幕放桌子兩端 |
| 檢察官桌 | 中心 (3.1, 0, −3.5)，沿 Z 長 2.8、深 0.7 | 與法檯垂直；檢察官坐 (3.65, 0, −4.15) 面向 −X |
| 訴訟參與人、被害人家屬席 | 桌中心 (3.3, 0, −1.2)，沿 Z 長 1.4、深 0.6 | 座位 (3.8, 0, −1.45)、(3.8, 0, −0.95) 面向 −X；有桌子可放卷 |
| 辯護人與被告桌 | 中心 (−3.1, 0, −3.5)，沿 Z 長 2.8、深 0.7 | 辯護人 (−3.65, 0, −4.15)、被告 (−3.65, 0, −2.85)，同桌，面向 +X |
| 應訊台 | (0, 0, −3.4)，寬 0.9、深 0.4、高 1.04 | 證人、鑑定人站在 (0, 0, −2.6)，面向法官。離台子 0.6，**不是 0.2**：說話手勢會往前伸 0.5，太近手會穿過台面 |
| 特約通譯 | 證人旁 (0.7, 0, −2.6) | 只在阮氏秋作證時出現 |
| 證人候席 | (±2.0, 0, −0.6) 長椅，長 1.2 | 劇情裡**不要讓還沒作證的證人坐這裡**：其他證人作證時他不得在場（刑訴 §184Ⅰ），要從旁聽區的門進來 |
| 欄杆 | Z 0，高 0.9 | 中央 1.2 公尺寬的活動門 |
| 旁聽區第一排桌 | Z 1.2 | +X 側學習法官（檢察官）席，−X 側學習律師、記者席 |
| 旁聽長椅 | Z 2.4、3.5、4.6、5.7，左右各一 | |
| 法警 | (−4.9, 0, −2.2) 站立 | 不設席位 |
| 門 | 法官：後側 (4.8, −9.9)；在押被告：左側牆 (−5.5, −5.5)；旁聽：+Z 牆中央 | 三條動線分開 |
| 大螢幕 | 左右牆各一，中心 (±5.4, 2.1, −4.1)，寬 1.6、高 0.9 | 播放證據；不可和在押被告門重疊 |

各方桌上都有顯示筆錄的螢幕，一律放側邊，不可擋住人臉。牆面與天花板乳白色，桌椅褐色或原木色。法檯後方是直條木牆，中間掛司法院標誌（使用者提供的圖檔），兩側各立一面國旗（P10e，使用者指定；`src/scene/emblems.ts`，三種法庭都有）。旁聽席和其他座位用塑膠牌標示。

**位子代號**（P2 程式已採用，劇本的 `cast`、`stage` 用這些）：`presiding`、`judgeLeft`（莊惟中）、`judgeRight`（葉沛琪）、`clerk`、`interpreter`、`prosecutor`、`participant`（訴訟參與人）、`companion`（陪同的人）、`defender`、`defendant`、`witness`（應訊台）、`specialInterpreter`、`waiting`、`bailiff`。P4 新增辦公室的 `deskLeft`、`deskRight`（S3）。所有場景共用一張位子表，代號不重複。

**走位路線**（2026-12-24 用實際角色走過，不會穿過桌子、欄杆或別人）。離場走相反方向。表上沒有的路線先用 `put` 直接出現，等用到那一章再補。

| 路線 | 經過的點 (X, Z) | 時間 |
|---|---|---|
| 旁聽區的門 `public` → 應訊台 | (0, 6.6) → (0, 1.2) → (0, −1.2) → (0, −2.6)，轉向法檯 | 約 7 秒 |
| 旁聽區的門 `public` → 特約通譯 | (0, 6.6) → (0, −1.2) → (0.45, −1.8) → (0.7, −2.6)，轉向法檯 | 約 7 秒 |
| 在押通道 `custody` → 被告席 | (−5.35, −5.5) → (−4.6, −5.2) → (−4.55, −3.5) → (−3.68, −3.5) → (−3.65, −2.85)，轉向 +X 後坐下 | 約 4 秒 |
| 在押通道 `custody` → 法警的位子（P4，離場用） | (−5.35, −5.5) → (−4.75, −5.1) → (−4.9, −2.2) | 約 3 秒 |

兩個人一起走時錯開 0.9 秒。被告和法警一起從在押通道離開時，被告要先站起來，法警會走在前面帶路，兩人最近 0.67 公尺，不會相撞（已測）。經過欄杆中央時活動門自動打開（P2 已做）。

## S2 國民法官法庭（scene: `courtCitizen`）

同一房間加寬到 14，換成**圓弧形法檯**，坐九人：
從旁聽席看，由左到右＝國民法官 5、3、1｜法官、**審判長**、法官｜國民法官 2、4、6。
家具、位子、鏡位都已寫好：`docs/samples/rooms-citizen.ts` 的 `courtCitizen`、`BENCH`、`OUTER`（P8a），已用實際角色在橫式和直式看過。**尺寸和位置不要改。**
位置：X＝−4.4、−3.3、−2.2、−1.1、0、1.1、2.2、3.3、4.4；Z＝−8.6＋0.045·X²，每人微微轉向中心。備位兩名接在兩端（X＝∓5.7），桌子和主法檯隔開一點。
書記官、通譯、應訊台、特約通譯和 S1 一樣；檢察官、辯護人、被告、訴訟參與人、法警往外移 0.8，位子代號前面加 `c`。牆上螢幕在 (±6.94, 2.1, −3.7)。
審判長自己的椅子、螢幕、名牌另外成一組（`courtCitizenChief`），`nineBench` 鏡位時和人一起藏起來。
國民法官穿便服，不穿法袍；名牌寫「國民法官1」～「國民法官6」「備位1」「備位2」，和審判長的名牌一樣用木質底。
**P8b**：旁聽席的位子 `guest1`～`guest6`（坐姿用椅子）；被告和法警從在押通道走進來的路線在 `PATHS`；審判長桌上多一支法槌，和審判長的東西一起藏。
**這幾個字要先加進名牌的貼圖**，不然牌子會是空白的，選任會場的「報到處」（塑膠底）也一樣；貼圖列數不夠就加高。

## S3 其他場景

| 代號 | 場景 | 重點 |
|---|---|---|
| `office` | 法官辦公室 | P4，見下面 |
| `detentionCourt` | 羈押審查庭 | P4，見下面 |
| `deliberation` | 評議室 | U 形桌、白板、大螢幕、便利貼；備位專用座位在牆邊 |
| `selection` | 選任會場（P8a） | 玩家坐在前方中間看出去，候選人坐成三排。個別詢問時坐到中間的桌子前，桌上立號碼牌。`rooms-citizen.ts` 的 `selection`、`HALL` |
| `briefing` | 會議室（P8a） | 審前說明，法官不穿法袍：用 `judge_a_plain`、`judge_b_plain`。大家圍著長桌，玩家坐在桌頭。`rooms-citizen.ts` 的 `briefing`、`MEETING` |
| `policeRoom`、`detentionCenter`、`prison`、`printShop`、`lawFirm` | 後續角色線用 | P10 以後再做。偵查庭已經做好（P10b，見下面） |

不做成 3D 的內容：命案被害人的遺體、傷口、血跡、相驗與解剖過程。死刑執行是例外（P10g，見 CASE C22）：開槍以後臉一律用頭罩蓋著，沒有傷口和血。需要說明時用人形線條圖或文字。

### 羈押審查庭與法官辦公室（P4）
兩個場景的家具都已寫好：`docs/samples/rooms.ts`，沿用 P1 的零件收集器和家具函式，已放進 P3 成品用實際角色看過。**尺寸和位置不要改。** 只做這一章用到的房間，和法庭放在同一個原點，一次只顯示一個。

**羈押審查庭**：座標沿用 S1（書記官、檢察官、辯護人、被告、法警的位子和鏡位都一樣），去掉旁聽區、欄杆、訴訟參與人席和兩側法官，對面牆移到 Z 0.9。法檯桌長 3.6，名牌寫「法官」。法官的椅子、螢幕、名牌另外成一組，`bench` 鏡位時藏起來。沒有旁聽人，也沒有審判長的人物。
牆上的掛鐘照 `date` 的時刻走：有寫時刻就照時刻（23:10、03:20），沒寫就指 9:30。

**法官辦公室**：玩家坐在 (0, 0, −1.2) 往 +Z 看，書桌中心 (0, 0, −0.55)。來的人站在書桌對面，面向玩家：
| 位子 | 位置 | |
|---|---|---|
| `deskLeft` | (0.38, 0, 0.8) | 玩家看過去的左邊 |
| `deskRight` | (−0.38, 0, 0.8) | 玩家看過去的右邊 |

第二章三位法官也在這裡討論（P5）：莊惟中站 `deskLeft`，葉沛琪站 `deskRight`，都穿便服；`desk` 鏡位兩個人都看得到臉。第五章的評議也用這裡（P7）；國民法官路線的評議用會議室 `briefing`（P9），不用另外做 `deliberation`。

**印刷廠**（`plant`，P10a，檢察官線）：`src/scene/rooms-inv.ts`。玩家站在 (0, 0, −2.6) 往 +Z 看，來的人站 `plantLeft`、`plantRight`。遺體不出現，最裡面用屏風圍起來。鏡位：`plant` 全景、`plantLeft`、`plantRight`；看東西的 `plantDoor`（後門的壞鎖）、`plantSafe`（開著的保險箱、少一格的帳冊架）、`plantTop`（工作檯，東西放在 `work`）。檢察官的辦公室沿用 `office`。
物件：`shoe` 鞋印照片、`hushPhone` 阮氏秋手機上的訊息、`callPhone` 江子睿來電、`searchPaper` 搜索票、`arrestPaper` 拘票、`scenePaper` 勘察報告。

**偵查庭**（`inquiry`，P10b，檢察官線）：同一個檔案的 `inquiry`。玩家坐檢察官的位子，被告 `inqDefendant` 和辯護人 `inqDefender` 並排坐在對面，書記官 `inqClerk` 在旁邊，法警 `inqBailiff` 站在門邊；牆上的攝影機亮紅燈，沒有旁聽席。檢察官後面的牆中間掛法務部標誌（使用者提供的圖檔），書記官那一側立一面國旗（P10e），用 `inqWall` 鏡位看。鏡位：`inquiry` 全景、`inqDefendant`、`inqDefender`、`inqClerk`。物件 `detainPaper` 羈押聲請書放在辦公桌上。羈押審查庭多了 `presiding` 的位子和鏡位，坐值班法官 `judge_duty`。訊問證人時用 `inquiryWitness`（P10c）：同一個房間，對面只有一個人，坐 `inqDefendant` 的位子，名牌換成「證人」。物件：`pressPhone` 記者來電、`policyPaper` 保險單、`chargePaper` 起訴書、`dropPaper` 不起訴處分書。橫式的 `deskLeft`、`deskRight` 往上移一些，「特大」字時人物手上的紙才看得到。
**監獄**（`prison`，P10g，檢察官線）：確認身分的房間。`prInmate` 坐對面，`prGuard` 站門邊；鐵門、掛鐘（照劇本時刻走）。鏡位 `prison`、`prInmate`、`prGuard`、`prDoor`、`prTop`、`prClock`。推床 `stretcher` 放 `floor`。
**刑場**（`chamber`，P10g）：沙地、墊子、一盞燈。`chInmate`、`chDoctor`、`chGuard` 都站著。鏡位 `chamber`、`chMat`、`chShot`（槍響那一刻）。`lying`（還沒戴頭罩）、`hooded`（戴頭罩）是沈柏舟本人的模型趴著，穿原來的衣服，放 `floor`；由 `people.lying()` 擺姿勢，模型沒載入才用 `props.ts` 的簡單造型。「一聲槍響。」那一格（`A6.exec.1792`）有一聲槍響，和字幕同時出現，比法槌大很多（`sound-cues.ts` 的 `shot`）。手上的東西：`gun`、`syringe`、`phone`；桌上：`recorder`、`execRecord`。不做傷口、血。
**分局詢問室**（`station`，P12a，辯護人線）：同一個檔案的 `station`。玩家坐在桌子這一側，沈柏舟 `stDefendant` 坐對面，警察 `stPolice` 站在門邊。牆上的攝影機亮紅燈，掛鐘照劇本的時刻走（`setClock`）。沒有警徽和機關標誌。鏡位：`station` 全景、`stDefendant`、`stPolice`；看東西的 `stTop`（桌面，東西放在 `interview`）、`stWall`（攝影機和掛鐘）。
**偵查庭，辯護人的位子**（`inquiryDefense`，P12a）：和 `inquiry` 同一個房間，檢察官坐 `inqProsecutor`，用 `inqProsecutor` 鏡位看。首頁「參觀偵查庭」（`#dev-inquiry`）和參觀法庭共用 `src/ui/dev-court.ts`。物件 `aidPhone` 是法律扶助派案的來電。

**看守所的律師接見室**（`jailVisit`，P12c）：`rooms-inv.ts` 的 `jailVisit`。玩家坐在桌子這一側，沈柏舟 `jvDefendant` 坐對面。右後方的牆是一大片玻璃（材質 `glass`），管理員檢查文件時在室內 `jvDoor`，接見時站在外面的走廊 `jvGuard`，用 `jvWindow` 看。桌上放 `interview`，鏡位 `jvTop`。物件 `letters`（兩封信）、`requestPaper`（調查證據聲請狀）。

**法庭螢幕的鏡位**（P12d）：手機橫放又開「特大」字時，`screen`、`cScreen` 會自動拉遠（`shots.ts` 的 `ROOMY`），螢幕上的字才不會被對話框蓋住。候選人的 `asked` 也一樣，直放、橫放都有（P12e）。看到一半才換字級，鏡位會馬上跟著換。物件 `visitNote` 是後巷住戶的訪查紀錄。

**閱卷室**（P12b）：沿用會議室 `briefing`，沒有人，只用 `tableTop` 看桌上的卷。物件 `flightPaper`（訂位紀錄和住宿登記）、`threatPaper`（高啟仁的簡訊翻拍）、`appealPaper`（抗告狀）、`wifePhone`（沈太太來電）。

光線分日夜（`light`），數值在 `rooms.ts` 的 `LIGHT`：夜裡環境光變暗、窗外變黑、檯燈亮起來。其他場景都用 `day` 那一組。
玩家眼睛的位置（ENGINE G8 第 12 點）：審查庭 (0, 1.7, −7.88)，辦公室 (0, 1.45, −1.5)；選任會場和會議室在 `rooms-citizen.ts` 的 `EYES`（P8a，這兩個場景也沒有審判長的人物）。

## S4 光線與材質（半寫實）

- WebGL2，`MeshStandardMaterial`。環境光用 three 內建的 `RoomEnvironment` 產生，不必下載 HDRI。
- **燈光與色調用這組，已實測最接近法袍的規定顏色**：`NeutralToneMapping`、曝光 1；`scene.environmentIntensity = 0.6`；`HemisphereLight('#ffffff', '#b9a58a', 1.2)`；主光 `DirectionalLight('#fff3e0', 0.5)`，位置 (1.5, 6, 3)；牆面底色 `#f7f1e4`。ACES 會讓藍、紫明顯變亮，不要用。
- 主光只在電腦版開陰影，另加天花板發光面板。手機版關閉即時陰影，改用角色腳下的圓形淡影。
- PBR 貼圖五組，全部用 Poly Haven（CC0）的 1k 檔：`oak_veneer_01`（桌面、木牆）、`american_walnut_veneer`（桌側、門）、`beige_wall_001`（牆）、`marble_01`（地板）、`fabric_leather_01`（椅面）。
  網址：`https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/名稱/名稱_diff_1k.jpg`，法線把 `diff` 換成 `nor_gl`，粗糙度換成 `rough`。
- 用 `sharp` 轉成 1024 與 512 兩組 WebP，放 `public/textures/hi`、`lo`。合計電腦版 5 MB 內、手機版 1.5 MB 內。
- 若執行環境連不到這個網站，不要重試：用 `sharp` 寫小腳本產生木紋與粉刷貼圖，並在 PROGRESS.md 記一行。
- 家具用程式建模，邊緣加 1～2 公分倒角（`RoundedBoxGeometry`），這是半寫實感的關鍵。重複的椅子、長椅用 `InstancedMesh`。

## S5 人物

**已備妥工具，不要重寫。** 來源 Microsoft Rocketbox（MIT 授權），32 名角色與 42 個動作都已實測轉檔成功。`clerk_plain`（P4）、`judge_a_plain`、`judge_b_plain`（P5）是書記官和兩位法官沒穿法袍的樣子，辦公室用。P5 的更新檔附了這兩個新模型，和重做過的 `judge_b`（原本的髮片近看會有灰白色反光，已經拿掉），**不必再跑工具**。P6 的更新檔附了重做過的 `expert_fang`（原本是金髮改色，臉旁邊會露出金色髮絲；眼鏡只剩鏡框時有黑色殘塊，一起拿掉了），也不必再跑工具。P10b 的更新檔附了 `judge_duty`、`clerk_inv`，也不必再跑工具。P8a 的更新檔附了六個候選人 `candidate_07`～`candidate_31`，同樣不必再跑工具。法袍底下的身體在轉檔時已經刪掉，所以**不能用隱藏法袍的方式變成便服**。

```
npm i -D fbx2gltf @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
node tools/build-models.mjs --force   # 角色與動作全部重做，並移除不用的舊檔；需能連 raw.githubusercontent.com
```
工具共四個檔案：`build-models.mjs`（主程式）、`robe.mjs`（法袍形狀）、`looks.mjs`（髮色、瞳色、服裝改色）、`cast.json`（角色對照與設定）。
產出：`public/models/hi`（電腦，合計約 13 MB）、`lo`（手機，約 6.3 MB）、`anim`（約 5 MB）。依場景只載入需要的角色。`LICENSE-Rocketbox.md` 必須跟著發布，製作名單也要標示。

**工具已經處理好、不用再調的外觀**：深色頭髮與深棕瞳色、法警深藍制服並去掉英文徽章與裝備、被告素色 T 恤並去掉刺青、家屬深色上衣、全部法袍。

載入要點
- `GLTFLoader().setMeshoptDecoder(MeshoptDecoder)`；同一模型重複使用時用 `SkeletonUtils.clone`。
- 骨架節點名稱載入後空白會變底線：`Bip01_Pelvis`、`Bip01_Head`。
- 蒙皮網格設 `frustumCulled = false`，或自行更新包圍球。
- 角色載入後面向 +Z；身高約 1.7～1.8。

**法袍**用材質名稱分成三塊：
- `robe`：上身與袖子。
- `robe_skirt`：下襬。**坐著時設成不顯示**，起立動作一開始就打開。
- `robe_collar`：檢察官的白色領套，保留模型自帶的材質。

`robe` 和 `robe_skirt` 都換成下面的材質，鑲邊顏色執行時設定：

```ts
function robeMaterial(trim: string) {
  const m = new THREE.MeshStandardMaterial({ color: '#0b0b0e', roughness: 0.82, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.uniforms.uTrim = { value: new THREE.Color(trim) };
    s.vertexShader = 'attribute vec2 _robe; varying vec2 vRobe;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRobe = _robe;');
    s.fragmentShader = 'uniform vec3 uTrim; varying vec2 vRobe;\n' + s.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\nfloat w = fwidth(vRobe.x); diffuseColor.rgb = mix(uTrim, diffuseColor.rgb, smoothstep(1.0 - w, 1.0 + w, vRobe.x));');
  };
  m.customProgramCacheKey = () => 'robe';
  return m;
}
```
顏色：法官 `#1b3f94`、檢察官 `#4a2670`、律師 `#ecebe6`、公設辯護人 `#1b5a36`、書記官 `#0b0b0e`、庭內通譯 `#a98a5a`。
已知限制：起立途中大腿可能短暫穿出下襬，會被桌子擋住，不用處理。站著時腿會穿過椅墊，也看不到；有餘力再讓椅子在起立時往後退 0.35。

## S6 動作

**人物控制的程式已備妥：`docs/samples/actor.ts`。** 搬到 `src/scene/actor.ts` 使用，不要從頭寫。動作切換、起立坐下、說話、眨眼、轉頭、走路都在裡面，已在 P1 的法庭用 18 名角色實測過。改寫時保留標「注意」的地方。

動作檔共 42 個，檔名前綴 `m_`、`f_` 依模型性別。工具已經依桌面 0.75、椅面 0.47 校正好：
- 人物原點的 y 一律用地面高度（法檯上是 0.4）。**不要另外加坐姿高度修正**，坐著就會貼在椅面、腳踩地、手放在桌面。
- 起立、坐下、走路都是原地動作，骨盆的水平位置不動。走路由程式移動人物，原速是男 1.40、女 1.29 公尺／秒。
- 動作檔裡原有的眨眼已拿掉，由程式控制。

| 狀態 | 動作 |
|---|---|
| 坐在桌後（法官、檢辯、書記官、被告、訴訟參與人） | `sit_table_idle_neutral_01`，隔一陣子插入 `sit_table_idle_look_around`、`sit_table_gestic_thoughtful` |
| 坐在長椅（證人候席、旁聽） | `sit_chair_idle_neutral_01`、`sit_chair_idle_look_around`、`sit_chair_gestic_thoughtful` |
| 緊張（只有男版） | `m_sit_table_idle_nervous_01`、`m_sit_chair_idle_nervous_01` |
| 站立說話 | `gestic_talk_neutral_01/02`、`_relaxed_01`、`_nervous_01`、`_sad_01` |
| 站立聆聽、點頭、搖頭 | `gestic_listen_neutral_01`、`_accept_01`、`_deny_01` |
| 站在桌邊翻卷（手撐在桌面） | `documents_idle` |
| 起立、坐下 | `sit_stand_up_chair_01`（男 1.5 秒、女 1.8 秒）、`sit_down_chair_01`（男 1.5 秒、女 2.0 秒）。有桌子的座位也用這兩個 |
| 走路 | `walk_neutral`，循環播放 |

待機類用 `LoopPingPong`，每個角色隨機起始時間與 0.9～1.1 倍速。切換用 0.3 秒 crossfade，起立前與坐下後用 0.5 秒。

臉部疊加在 `mixer.update` 之後：
- 說話：`Bip01_MJaw` 繞自身 Z 軸 0～+8°。+Z 是張嘴，−Z 會閉過頭。
- 眨眼：`Bip01_LEyeBlinkTop`、`Bip01_REyeBlinkTop` 的 `position.x` 減 0.010，約 0.14 秒來回，每 3～6 秒一次。這兩根骨頭要**位移**，旋轉沒有作用。
- 視線：頸 35%、頭 65%，水平不超過 40°，慢慢轉過去。
- 陷阱：three.js 的 mixer 發現數值和上一格相同時不會重寫骨頭，每格直接往上加會越加越多。先還原、再更新、最後疊加（寫法見 `actor.ts`）。

劇本的 `anim` 欄（`docs/ENGINE.md` 的 `AnimId`）只用這些代號，對應 `actor.perform()`：`sit`、`stand`、`nod`、`shake`、`read`、`calm`、`nervous`、`sad`。前五個是動作，後三個設定心情。女版的 `sad` 說話時會把手舉到頭上，動作很大，羅以恩不要用（P6 試過）。誰在說話由 `who` 決定，不寫在 `anim`。

效能：旁聽人每秒更新 10 次就夠。**最低畫質會讓坐著的旁聽人停止更新，但是收到起立、坐下之後，要再更新 3 秒讓動作做完**（P6 修正）。現在全體起立再坐下時，旁聽人會停在站姿。

起立規則：在庭之人陳述時起立、說完坐下，法官除外；審判長入庭與宣判時全體起立。全體起立時每個人隨機晚 0～0.4 秒，看起來才自然。

## S7 鏡位

「直式看得到誰」是這個鏡位在 360×640 也能看清楚臉的位子，內容檢查用這一欄：誰說話，鏡位就要看得到誰。
別人說話而且這一格有選項時，用近景鏡位，不要用 `bench`：直式時選項會蓋到遠處的人。

| 代號 | 位置 → 看向 | 視角：橫式／直式 | 直式看得到誰 | 用途 |
|---|---|---|---|---|
| `bench` | (0, 1.95, −9.2) → (0, 0.95, −2.5) | 50／62 | `witness`、`specialInterpreter` | 玩家當審判長的主視角。橫式能同時看到檢辯雙方與證人。隱藏玩家自己的人物、椅子、螢幕、名牌 |
| `judges` | (0, 1.7, −3.2) → (0, 1.35, −7.9) | 42／60 | `presiding`、`clerk` | 其他角色看法官 |
| `gallery` | (0, 2.6, 6.3) → (0, 0.95, −6) | 50／62 | （只配旁白） | 開場與宣判全景 |
| `defense` | (−0.6, 1.5, −4.6) → (−3.65, 1.2, −3.5) | 42／60 | `defender`、`defendant` | 辯護人與被告同框 |
| `witness` | (0.9, 1.5, −4.9) → 證人的臉 | 36／46 | `witness` | |
| `testimony` | (0.35, 1.6, −5.75) → (0.35, 1.6, −2.6) | 36／46 | `witness`、`specialInterpreter` | 證人和特約通譯同框 |
| `prosecutor` | (0.7, 1.5, −4.5) → 檢察官的臉 | 36／46 | `prosecutor` | |
| `defender` | (−0.7, 1.5, −4.5) → 辯護人的臉 | 36／46 | `defender` | |
| `defendant` | (−0.7, 1.5, −3.2) → 被告的臉 | 36／46 | `defendant` | |
| `victim` | (1.1, 1.45, −1.9) → 訴訟參與人的臉 | 36／46 | `participant` | |
| `clerk` | (−0.1, 1.5, −3.85) → 書記官的臉 | 36／46 | `clerk` | 朗讀案由 |
| `interpreter` | (0.1, 1.5, −3.85) → 庭內通譯的臉 | 36／46 | `interpreter` | |
| `judgeLeft` | (−2.2, 1.9, −4.9) → 莊惟中的臉 | 36／46 | `judgeLeft` | |
| `judgeRight` | (2.2, 1.9, −4.9) → 葉沛琪的臉 | 36／46 | `judgeRight` | |
| `presiding` | (0, 1.85, −4.8) → 審判長的臉 | 36／46 | `presiding` | 其他角色線用 |
| `bailiff` | (−2.2, 1.6, −1.5) → 法警的臉 | 36／46 | `bailiff` | |
| `audience` | (0.4, 1.9, −1.1) → (−2.3, 1.0, 2.7) | 50／62 | 旁聽人 | 旁聽席 |
| `room`（P4） | (1.6, 2.3, 0.45) → (−0.35, 0.95, −5.2) | 50／62 | （只配旁白） | 羈押審查庭全景 |
| `desk`（P4） | (0, 1.5, −1.62) → (0, 1.08, 0.8) | 46／56 | `deskLeft`、`deskRight` | 辦公室，玩家的主視角 |
| `deskLeft`（P4） | (0.05, 1.5, −1.62) → 左邊那個人的臉 | 36／46 | `deskLeft` | |
| `deskRight`（P4） | (−0.05, 1.5, −1.62) → 右邊那個人的臉 | 36／46 | `deskRight` | |
| `exhibit`（P7b） | (0, 2.02, −3.3) → (0, 0.8, −4.47) | 27／42 | （看物件） | 法庭中間的證物桌 |
| `screen`（P7b） | (−2.72, 2.16, −4.1) → (−5.4, 2.18, −4.1) | 34／58 | （看物件） | 被告席後面牆上的螢幕 |
| `crowd`（P7b） | (−2.35, 1.66, 0.25) → (−3.5, 1.14, 2.4) | 36／46 | （看物件） | 旁聽席近景，拍舉手機的 `citizen_2` |
| `benchTop`（P7b） | (−0.06, 1.84, −7.98) → (−0.06, 1.15, −7.44) | 38／54 | （看物件） | 玩家低頭看法檯桌面。和 `bench` 一樣隱藏玩家自己 |
| `deskTop`（P7b） | (−0.24, 1.4, −1.16) → (−0.24, 0.75, −0.67) | 36／48 | （看物件） | 玩家低頭看辦公室的書桌 |

`testimony` 和 `clerk` 以下七個是 P3 新增，座標已經在 P2 的法庭裡用橫式、直式、坐著、站著測過。P4 新增的四個也測過。羈押審查庭可以用 `room`、`bench`、`defense`、`prosecutor`、`defender`、`defendant`、`clerk`、`bailiff`。
玩家自己說話時，鏡位拍他說話的對象，比一直用 `bench` 看空牆好（第一章已經這樣寫）。
P8a 的鏡位都在 `rooms-citizen.ts` 的 `CAMS`，直接併進鏡位表，`lift` 的規則一樣。看得到誰：和位子同名的鏡位看得到那個位子；`nineLeft` 看得到 `citizen1`、`citizen3`、`citizen5`，`nineRight` 看得到 `citizen2`、`citizen4`、`citizen6`；`hallTwo`、`hallTen` 看得到 `hall2`、`hall10`；`hall`、`nine`、`meeting`、`askedTop`、`wall` 只配旁白和玩家自己說話。`askedTop`、`wall` 比照 P7b 的五個，算看物件的鏡位。
P8b 的鏡位也在 `CAMS`。看得到誰：名字和位子一樣的看得到那個位子（`judgeA`、`citizen1`～`citizen6`、`cProsecutor`、`cDefender`、`cDefendant`、`meet6`）；`cDefense` 看得到 `cDefender`、`cDefendant`；`cVictim` 看得到 `cParticipant`。`cScreen`、`cCrowd`、`cBenchTop`、`tableTop` 是看物件的，`cBenchTop` 和 `nineBench` 一樣隱藏玩家自己。`witness`、`testimony`、`clerk`、`exhibit` 兩個法庭共用，因為位子一樣。
P7b 的五個在這兩個大小都試拍過：物件都在對話框上面。`screen` 時辯護人站著也不會擋到畫面。
`bench`、`judges`、`gallery`、`audience`、`room`、`desk` 以外的鏡位，看向點再往下移「距離 × tan(視角 ÷ 2) × 0.22」，直式用 0.42，臉會落在畫面上方，不被對話框蓋住。

**手機橫放時的選項**（P6）：選項在畫面右半邊，會蓋到正中央和右邊的人。這一格有選項（或 `cards`、`clock`）而且符合 `(orientation: landscape) and (max-height: 480px)` 時，用 `camera.setViewOffset(寬, 高, 寬 × 0.2, 0, 寬, 高)` 把畫面往左移五分之一，中央的人就會落在左半邊的中間；沒有選項時用 `clearViewOffset()`。每次畫圖前、更新投影矩陣之前設定，0.3 秒左右移過去，減少動態時直接切換。異議面板也要移。

鏡頭切換用 0.6 秒緩動；減少動態時直接切換。**每一格要先更新攝影機，再決定哪些人在畫面外要隱藏。** P2 的順序相反，直接切換時第一格會少人，P3 修掉。

## S8 介面

**版面和樣式已備妥：`docs/samples/ui.html`。** 裡面的 `<style>` 整段搬到 `src/ui` 使用，HTML 只是示範結構。已用法庭實際畫面當背景，在 360×640、640×360、1280×720 與三種文字大小測過：沒有東西超出畫面、按鈕都有 44px、對話框不蓋臉。用瀏覽器打開 `ui.html?state=choices&size=xl` 可以看各種狀態。

- **對話框**在下方：說話者名牌、職稱、文字、繼續鈕；這一格有 `law` 時多一個「法條」鈕。上緣不高過畫面的 38%（直式）、48%（橫式），這就是說話者下巴的位置。
- **名牌和法庭裡一樣**：法官是木色，其他人是白色席位牌。名牌寫姓名，旁邊寫職稱；玩家自己說話時名牌寫職稱，旁邊寫「你」。旁白沒有名牌，字色較淡。
- **選項**直排，前面有數字。放不下時只捲動選項區，並顯示「往下還有選項」。手機橫放時，選項移到右半邊。順序每次玩都不同（ENGINE G8 第 14 點，P5）。
- 有選項的那一格，「法條」鈕放在名牌右邊；沒有名牌就放在旁白右邊。不要另外佔一行，手機才看得到人（`.side`，P5）。
- **上方細條**：目前步驟（例如「調查證據：證人蔡萬壽」）、日期、案卷、紀錄、設定。
- **異議**：上緣倒數條、剩幾秒、原問句、異議理由、對造意見，下面兩個大按鈕，有理由固定在左、駁回固定在右。這個面板可以高過上面那條線，因為重點是原問句。
- **案卷**有還沒看過的文件時，「案卷」鈕旁邊有一個點，清單裡標「新」；打開時先顯示最新的那一份。文件的清單收成一行「全部 N 份文件」，點開才列出全部，選了一份就收起來（P5；第二章最多十二份，不收起來會把內文擠到畫面外）。文件有 `mark` 時用紅框印在標題下面，有條件的註記顯示第一個成立的。
- **案卷、紀錄、法條**用白紙和標楷體，像台灣的司法文書；紀錄的標題是章名，內容排成審判筆錄的樣子：說話寫成「檢察官：……」，旁白加括號，玩家的選擇用粗體。其他介面用系統黑體。
- **設定**：文字大小（標準、大、特大）、提示模式、異議倒數、減少動態、畫質。改了立即生效並存起來。
- **首頁**用 `public/ui/home.webp`（從審判長的位子看出去，全場起立）。有存檔時第一顆是「繼續：章節名稱」。說明文字改成「你是法官。從搜索票開始，走完一件殺人案，每個決定都會留下紀錄。」開始鈕指到第一個正式章節；章節選單每一章下面寫它的 `brief`（P4）。示範放在「參觀法庭」旁邊，按鈕寫「練習：第一次開庭」（P7）。最後一章玩完的存檔，第一顆按鈕寫「看結局」（P7）。
- **上方細條的日期**：`date` 有時刻就一起顯示，例如「2026 年 10 月 17 日　16:30」（P4）。
- **檢討頁**：依序列出每個選擇、評價（妥適、有瑕疵、違法、裁量）、`why`、條號全名。裁量題不分對錯。評價要有文字，不能只靠顏色。只列這一章的決定，依步驟和日期分組，重做過的步驟會有兩組。勾選過卡片或時間表的決定，在結果下面加一行小字，寫出當時勾了什麼（P5）。最下面有下一章就放「下一章」鈕，還沒做就寫一行「後面的章節還在製作」（P4）。
- **特殊互動**的版面在 `ui.html` 的 `warrant`、`clock`、`cards`；第二章的證據清單是 `evidence`，分成兩類是 `sort`（P5）。
- **母語原句**（P6）：放在國語傳譯的上面，樣式是 `.say .native`，版面看 `ui.html` 的 `native`。規則在 ENGINE G8 第 17 點。
- **程序選單**（P6）最多五個選項，版面看 `ui.html` 的 `menu`。只給某條路線的章節，檢討頁最下面的樣子看 `route`（ENGINE G8 第 16 點）。
- **表決板**（P7）：法官的木色名牌、意見、累計票數，過半數的那一列用框線標出來。選項很短，排成好幾欄；沒有人在說話，所以可以蓋到畫面的 74%。版面看 `ui.html` 的 `vote`、`terms`、`count`。
- **結局頁**（P7）：最後一章不進檢討頁，改進結局頁。版面看 `ui.html` 的 `ending`，規則在 ENGINE G6。
- **鍵盤**：Enter 或空白鍵繼續；數字鍵選選項；Tab 移動；Esc 關面板。面板打開時焦點留在面板裡，關閉後回到原來的按鈕。
- **螢幕閱讀器**：逐字出現的文字設 `aria-hidden`，另外放一份完整句子在 `aria-live` 區。
- 視覺只用一個強調色（低彩度金褐）。不要用 `backdrop-filter`，手機會掉幀。不要用美式法庭的天平、羅馬柱裝飾。

## S9 聲音（P9b）

全部用 WebAudio 合成，沒有音檔、沒有配音。`src/ui/sound-cues.ts` 決定這一步要出什麼聲音（純函式），`src/ui/sound.ts` 負責合成。

| 聲音 | 什麼時候 |
|---|---|
| 法槌 | `gavel`，在槌子落下的那一刻（抬起 0.4 秒後），兩下隔 0.5 秒 |
| 椅子和衣服 | `all: 'stand'`、`'sit'`，敲槌之後 |
| 開門、腳步、關門 | `enter`、`exit`。下一步開始時沒走完的腳步收掉，因為人會直接到位 |
| 翻紙 | 桌上多了文件、有人拿起文件、玩家打開案卷 |
| 放下東西 | 桌上多了扳手、卷證箱、便當、抽籤箱、手機 |
| 手銬 | 戴上或解開手銬 |
| 房間的空調聲 | 一直有，很小聲；法庭回音大，辦公室回音小 |

- **聲音不表示選得對不對**，選項、評價、異議倒數都不出聲。聲音說的事，文字也一定有寫。
- 換場的那一格，桌上本來就有的東西不出聲。「減少動態」時不變黑，槌聲不加那 0.3 秒（P10a）。
- 設定有「聲音：正常、小聲、關」，預設正常，存在原本的設定裡。舊的設定沒有這一項就當正常。
- 第一次點畫面之後才會出聲（瀏覽器規定）。切到別的 App 時停止，回來後恢復。瀏覽器不支援時安靜略過，不影響遊戲。

## S10 效能預算

| 項目 | 手機 | 電腦 |
|---|---|---|
| 第一個可玩場景的下載量 | ≤ 12 MB | ≤ 25 MB |
| 同場角色 | ≤ 20，旁聽人用低更新率（P2 實際是 19 人） | ≤ 24 |
| draw calls | ≤ 150（第二章用最低畫質測，最多 81：`gallery` 鏡位加六名旁聽人） | ≤ 300（P2 實測 154～181） |
| 像素比上限 | 1.5 | 2 |
| 目標 | 30 fps | 60 fps |

自動分級：開場測兩秒，低於 24 fps 就降一級（關陰影 → 降像素比 → 遠處角色停止動作）。提供手動切換。

## S11 物件（P7b）

全部在 `docs/samples/props.ts`，用程式做的，不用下載檔案。造型、尺寸、文字都不要改。

**手上、身上的東西**（`held(id)`，指令 `hold`）
| 代號 | 樣子 | 手要到的位置 |
|---|---|---|
| `cuffs` | 手銬：兩個銬環加五節鍊子，每格依兩隻手腕的位置擺 | 兩手靠攏。坐著放在桌上，站著和走路在肚子前面 |
| `phone` | 手機，背面朝前，亮紅點表示在錄。第三章由 `citizen_2` 拿 | 右手舉到臉旁邊，左手照原本的動作 |
| `paper` | 一張 A4，正面朝自己 | 兩手拿著，在胸前 |

- 手的位置用 `Arms`（兩段骨頭的反向運動）。**`Arms.layers` 的四根骨頭要加進 Actor 每格還原的名單**，和脖子、下巴一樣；不加的話，動作沒更新的時候手臂會越轉越歪。
- 每格的順序：還原骨頭 → 動作更新 → 記下骨頭 → `arms.update(…)` → `held.place(…)` → 下巴、眨眼、轉頭。姿勢是坐就用 `hands.sit`（旁聽椅用 `hands.chair`），站著、走路用 `hands.stand`。讀檔、換場時 `arms.update` 的秒數給 0，手直接到位。
- 物件加在人物的外層群組，不要掛在骨頭上（骨頭有縮放）。人物隱藏或在畫面外時一起隱藏。
- 旁聽人平常更新得比較慢，最低畫質還會停住；拿起或收起東西之後要正常更新三秒。

**桌上的東西**（`item(id)`，指令 `lay`；位置和轉向用 `SPOTS`）
| 位置 | 場景 | 說明 |
|---|---|---|
| `exhibit` | `court` | 證物桌（`exhibitTable()`）放在 (0, 0, −4.5)，有東西才出現。`boxes` 自己有推車，不放證物桌，直接放地上 |
| `bench`、`slip` | `court` | 玩家面前的判決書、旁邊推過來的紙條 |
| `defender` | `court`、`detentionCourt` | 辯護人面前 |
| `defendant` | `court` | 被告面前 |
| `desk` | `office` | 書桌上，避開原本就有的卷宗、筆筒、杯子、螢幕 |
| `floor` | `office` | 門邊的地上，只放 `boxes` |

東西：`wrench` 扳手（裝在透明證物袋）、`coat` 外套（右袖口圈起來，**不要畫血**）、`boxes` 三箱偵查卷證、`lunch` 便當，其他都是文件，標題寫在 `DOCS`。`oath` 是簽名欄空白的結文，只用在忘了讓證人具結的時候。

**螢幕**（`screens()`，指令 `screen`）：兩側牆上原本的黑色螢幕前面各貼一片。畫面有監視器、平面圖、訊息、保單、購買紀錄、通聯、警詢筆錄、受傷位置，內容和 CASE C3、C5 一致。

**P8a 新增**：`held('oath')` 舉右手（全體詢問舉手、宣誓都用它，手上沒有東西）；`asked` 位置（選任會場中間的桌子）放號碼牌 `no07`～`no31`、抽籤箱 `drawBox`、抽出來的卡 `drawn3`、`drawn6`、`drawn8`；螢幕畫面 `schedule`。`screens()` 多一個參數，給這個場景螢幕的位置（`rooms-citizen.ts` 的 `SCREENS`）。
**P8b 新增**：國民法官法庭也有 `exhibit`（證物桌，位置和法庭一樣）、`bench`、`slip`；會議室的 `table` 放三個便當 `lunches`、一支亮著貼文的手機 `webPost`；螢幕畫面 `openP`、`openD`、`issues`。
**P9 新增**：會議室的 `table` 可以放 `slips`（一疊折起來的紙條，打開的那張寫著「如果判錯了，怎麼辦？」）；國民法官法庭多一個位置 `defendant`（被告面前的桌面，放具保的文件）；螢幕畫面 `flow`（評議的順序）、`terms`（殺人罪可以判多重）；會議室的鏡位 `meet1`、`meet4`，看得到同名的位子。

拿走東西時呼叫 `free()`，把貼圖一起釋放；共用的材質它會留著。國民法官路線（P8）沿用這一套。

**被告線的場景**（P13a，`src/scene/rooms-life.ts`）：鏡頭是沈柏舟的眼睛。
- `shop` 五金行；`works` 還在營業的印刷廠；`worksAfter` 案發以後，保險箱開著、帳冊少一本；`car` 車上，擋風玻璃外是巷子和印刷廠；`hotel` 旅館房間。
- `works`、`worksAfter` 和檢察官線的 `plant` 是同一個函式 `plant(b, k, state)`，不寫 `state` 就是警方勘察的樣子。
- `works`、`worksAfter`、`car`、`hotel` 分日夜；車上的晚上用 `LIGHT.street`，比較暗。
- 位子 `shCai`、`wkLuo`、`wkHe`、`wkRuan`、`hoPolice`；看物件的鏡位 `shTop`、`wkTop`、`carSeat`、`hoTop`。
- 物件 `goods`、`ledger`、`talkPhone`、`dialPhone`、`ticketPhone`、`homePhone`、`carKey`。
- 人物多了 `victim_luo`（Construction_Male_02，拿掉安全帽）、`victim_he`（Medical_Female_01，衣服改色）。

**被告線第二章的場景**（P13b，`src/scene/rooms-life.ts`）：
- `stationSuspect` 分局、`inquirySuspect` 偵查庭：和 `station`、`inquiry` 同一個房間，換成沈柏舟的位子看出去。`ssPolice`、`ssLawyer` 是對面同一張椅子，先後坐警察和律師；`ssDoor` 站在門口；`isLawyer` 是坐在旁邊的律師。
- `holding` 候審室：長椅、鐵條，法警站在外面（`hdBailiff`），`hdBench` 看長椅上的東西。
- `intake` 看守所的報到處：櫃檯、保管袋的層架、右邊的鐵門和舍房走廊。管理員站 `inGuard`，`inTop` 看櫃檯，`inGate` 看鐵門。
- 物件 `belongings`（保管的東西）、`uniform`（號碼 2613）、`custodyPaper`（押票）。
- `ROOMY` 加了看物件的鏡位：手機橫放「特大」字，選項不會再蓋住車鑰匙、帳冊、手套帆布麻繩。

**被告線第三、四章的場景**（P13c，`src/scene/rooms-life.ts`）：
- `cell` 舍房：木板床、矮桌、高的小窗、鐵門。同房的人坐床沿 `ceMate`，管理員站在門外 `ceGuard`，從門上的小窗看得到臉；`ceTop` 看矮桌，`ceWindow` 看窗戶。分日夜。
- `jailMeet` 律師接見室：和 `jailVisit` 同一個房間，換成沈柏舟的位子；對面 `jsSeat` 坐律師或做鑑定的醫生，`jvWindow` 看玻璃外的管理員。
- `visitRoom` 家屬接見室：隔著玻璃，太太坐 `vwWife`，`vwTop` 看話筒。
- 物件 `meal`、`noteSlip`、`newspaper`、`pills`、`handset`。
- 新人物 `jailer` 管理員、`cellmate` 阿國、`wife` 沈太太。`tools/looks.mjs` 多了 `knit`，把無袖上衣變成長袖。檢察官線、辯護人線的看守所照舊，沒有換人。

**被告線第五、六章的場景**（P13e、P13f）：
- 法庭沿用 `courtCitizen`，沈柏舟不出現；沈太太坐 `guest2`。
- `prisonMeet` 監獄確認身分的房間：和 `prison` 同一個房間，檢察官坐對面 `pmSeat`。
- 刑場沿用 `chamber`，多一個看燈的鏡位 `chLamp`。`lying`、`hooded` 會自動載入沈柏舟的模型（`rolesIn`）。槍響的那一格是 `S6.cham.110`（`sound-cues.ts` 的 `SHOTS`）。
- 作者工具多了兩個按鈕：「被告：從執行那天開始」「被告：直接到刑場」。
- `ROOMY` 加了 `stDefendant`、`jsSeat`：手機橫放「特大」字，辯護人第一章看得到手銬，被告第四章看得到律師手上的紙。

**書記官線第一章的場景**（P14a，`src/scene/rooms-life.ts`）：
- `clerkRoom` 書記官辦公室：自己的桌子、服務櫃檯、卷宗架、月曆、掛鐘。來的人站在櫃檯外 `crVisitor`，`crTop` 看桌面。分日夜。
- `recView` 從法庭書記官的位子看出去，`recTop` 看桌上的螢幕；`court`、`courtCitizen` 都能用。玩家就是書記官，這兩個鏡位不要放 `clerk`。
- 物件 `deskPhone`、`twoCharges`、`servePaper`、`noticePaper`、`summonsPaper`。
- `ROOMY` 加了 `crTop`、`recTop`、`chGuard`，`stDefendant` 再拉遠：手機橫放「特大」字，手銬和槍看得到。

**書記官線第二、三章**（P14b、P14c）：場景都沿用。法庭用 `courtCitizen`，把 `nine()` 裡的 `clerk` 拿掉。螢幕的字照實際寬度斷行，標點不放行首，最多五列（選項出現時最新一行才不會被蓋住，P15a 改），放不下時從最舊的整行拿掉。物件 `minutesBook`、`verdictCopy`、`appealForm`、`petition`、`audioPlayer`。結局頁的對照樣式是 `game.css` 的 `.record`。

**國民法官線的場景**（P15a，`src/scene/rooms-life.ts`）：
- `flower` 花店：工作檯、三層花架、玻璃門。阿蘭姐站 `fsBoss`，`fsTop` 看檯面。
- `myRoom` 玩家的房間：書桌、窗、床。`myTop` 看桌面，`myWindow` 看窗外。分日夜。
- 選任會場多 `hlView`（第三排看出去）、`hlChief`；審判長坐 `hallChief`。會議室多 `mtView`（桌尾看出去）、`mtChief`；審判長坐 `meetChief`，用便服模型 `presiding_plain`。這兩個位子沒有放椅子，法官線的畫面不變。
- 國民法官法庭多 `rvView`、`rvTop`（備位 1 號）、`c5View`、`c5Top`（5 號）；筆記本放 `seatR`、`seat5`。
- 物件 `surveyForm`、`friendPhone`、`groupPhone`、`searchPhone`、`motherPhone`、`courtPhone`、`notebook`。`notebook` 的字來自 `view.record`，由 `rig.lay` 更新。
- P15c、P15d：場景都沿用。物件 `opinionPaper`、`deathPaper`（評議意見單）、`newsCourt`、`newsDeath`（報紙）、`lilies`（百合花）。會議室的筆記本放 `table`。`ROOMY` 加了 `fsBoss`、`mtChief`。
- P16a：法庭螢幕多一張 `video`（視訊作證）。說話的人用 `voice`，鏡位用 `screen` 或 `cScreen`，姓名後面寫「視訊」。
- P16b：後巷住戶 `neighbor` 坐 `witness`。物件 `ledgerPage`（帳冊第 43 頁）、`labPaper`（第二次鑑定）放 `exhibit`，放大 1.7 倍。

- P17a：`fan`（Male_Adult_02 換衣服顏色）坐 `defendant`，`su`（Business_Female_02 換衣服顏色）坐 `guest7`。一位法官審理時，法檯上不放人，鏡位用 `bench`，不要用 `gallery`、`judges`、`presiding`。物件 `bankCard`、`mailSlip`、`cardCharge`、`bankOut`、`bankLeft`、`loanChat` 放辦公室的 `desk`。
- P17b：沿用 P17a 的安排。有扶助律師時 `defender` 坐 `defender`；蘇玉琴作證時從 `public` 走到 `witness`，結束後回 `guest7`。新物件放在 `bench`（法庭）或 `desk`（辦公室）。
- P18：`case` 是 `card` 的章節，法檯中間的名牌是「法官」，兩側不放名牌。`judges` 直放的視角 74 度。開特大字時看物件的鏡位在 `shots.ts` 的 `ROOMY`，`port` 是直放。
