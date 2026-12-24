# SCENES：場景、人物、素材

## S1 座標與刑事法庭（scene: `court`）

單位公尺，Y 向上。原點在欄杆中央的活動門；**法檯在 −Z，旁聽區在 +Z**。
從旁聽席面向法官時，右手邊是 +X。**檢察官在 +X，辯護人與被告在 −X。**
注意：玩家坐在法檯上往外看時左右相反——檢察官在玩家的**左手邊**，被告在**右手邊**。做完鏡位後務必確認沒有左右顛倒。

兩個數字的座標是 (X, Z)。桌面頂高 0.75、椅面高 0.47，法檯上的東西再加 0.4。人物原點到桌子近緣固定 0.2。

房間：寬 11（X −5.5～5.5）、深 17（Z −10～7）、高 3.6。

| 物件 | 位置 | 說明 |
|---|---|---|
| 法檯平台 | X −4～4，Z −9.6～−7.0，高 0.4 | 法定 0.25～0.5 |
| 法檯桌 | 中心 (0, −7.3)，長 7.6、深 0.75 | 木質，正面有飾板；桌面有木質職稱名牌、螢幕（低矮、斜放）、麥克風；審判長位置放木質法槌與槌座 |
| 審判長 | (0, 0.4, −7.88) | 面向 +Z |
| 法官 | (∓1.7, 0.4, −7.88) | 莊惟中 −X、葉沛琪 +X |
| 書記官、庭內通譯 | (−0.7, 0, −6.2)、(0.7, 0, −6.2) | 同一張桌，**面向旁聽區**。桌：中心 (0, −5.65)，長 2.8、深 0.65 |
| 檢察官桌 | 中心 (3.1, −3.5)，沿 Z 長 2.8、深 0.7 | 與法檯垂直；檢察官坐 (3.65, 0, −4.15) 面向 −X |
| 訴訟參與人、被害人家屬席 | 桌：中心 (3.3, −1.2)，沿 Z 長 1.4、深 0.6 | 座位 (3.8, −1.45)、(3.8, −0.95)，面向 −X；有桌子可放卷 |
| 辯護人與被告桌 | 中心 (−3.1, −3.5)，沿 Z 長 2.8、深 0.7 | 辯護人 (−3.65, 0, −4.15)、被告 (−3.65, 0, −2.85)，同桌，面向 +X |
| 應訊台 | 中心 (0, −3.4)，寬 0.9、深 0.4、高 1.04 | 證人、鑑定人在此面向法官；站或坐在 (0, 0, −3.0)（近緣外 0.2） |
| 特約通譯 | 證人旁 (0.7, 0, −2.6) | 只在阮氏秋作證時出現 |
| 證人候席 | (±2.0, 0, −0.6) 長椅，長 1.2 | |
| 欄杆 | Z 0，高 0.9 | 中央 1.2 公尺寬的活動門 |
| 旁聽區第一排桌 | Z 1.2 | +X 側學習法官（檢察官）席，−X 側學習律師、記者席 |
| 旁聽長椅 | Z 2.4、3.5、4.6、5.7，左右各一 | |
| 法警 | (−4.9, 0, −2.2) 站立 | 不設席位 |
| 門 | 法官：後側 (4.8, −9.9)；在押被告：左側牆 (−5.5, −5.5)；旁聽：+Z 牆中央 | 三條動線分開 |
| 大螢幕 | 左右牆各一，中心 (±5.4, 2.1, −4.1)，寬 1.6、高 0.9 | 播放證據；不可和左側牆的在押被告門重疊 |

各方桌上都有顯示筆錄的螢幕。每張桌上的螢幕放側邊，不可擋住人臉；法檯上的螢幕要低矮、斜放。牆面與天花板乳白色，桌椅褐色或原木色。法檯後方用素面直條木牆，**不放國旗、國徽、院徽**。旁聽席和其他座位用塑膠牌標示。

## S2 國民法官法庭（scene: `courtCitizen`）

同一房間加寬到 14，換成**圓弧形法檯**，坐九人：
從旁聽席看，由左到右＝國民法官 5、3、1｜法官、**審判長**、法官｜國民法官 2、4、6。
位置：X＝−4.4、−3.3、−2.2、−1.1、0、1.1、2.2、3.3、4.4；Z＝−8.6＋0.045·X²；每人微微轉向中心。
備位兩名坐法檯兩端外側 (±5.6, 0.4, −7.3)。其餘席位沿用 S1，X 向外移 0.8。
國民法官穿便服，不穿法袍；名牌只寫「國民法官1」這種代號。

## S3 其他場景

| 代號 | 場景 | 重點 |
|---|---|---|
| `office` | 法官辦公室 | 書桌、卷宗推車、檯燈；看搜索票聲請書 |
| `detentionCourt` | 羈押審查庭 | S1 縮小版：法官一人、書記官、檢察官、辯護人、被告、法警；**沒有旁聽人** |
| `deliberation` | 評議室 | U 形桌、白板、大螢幕、便利貼；備位專用座位在牆邊 |
| `selection` | 選任會場 | 報到桌、成排座椅、前方審判長席；候選人胸前掛號碼 |
| `briefing` | 會議室 | 審前說明，法官不穿法袍 |
| `policeRoom`、`prosecutorRoom`、`detentionCenter`、`prison`、`printShop`、`lawFirm` | 後續角色線用 | P10 以後再做。偵查庭：檢察官坐上方，書記官在旁，被告單獨坐正中央，前方有螢幕；律師坐後方或側邊；沒有旁聽席 |

不做成 3D 的內容：屍體、傷口、血跡、相驗與解剖過程、死刑執行。需要說明時用人形線條圖或文字。

## S4 光線與材質（半寫實）

- WebGL2，`MeshStandardMaterial`。環境光用 three 內建的 `RoomEnvironment` 產生，不必下載 HDRI。
- 燈光與色調：`NeutralToneMapping`、曝光 1；`scene.environmentIntensity = 0.6`；`HemisphereLight('#ffffff', '#b9a58a', 1.2)`；主光 `DirectionalLight('#fff3e0', 0.5)`，位置 (1.5, 6, 3)；牆面底色 `#f7f1e4`。**不要用 ACES**，它會讓法袍的藍、紫變亮。
- 主光在電腦版有陰影，另加天花板發光面板。手機版關閉即時陰影，改用角色腳下的圓形淡影。
- PBR 貼圖用 Poly Haven（CC0）的 1k 檔：`oak_veneer_01`（桌面、木牆）、`american_walnut_veneer`（桌側、門）、`beige_wall_001`（牆）、`marble_01`（地板）、`fabric_leather_01`（椅面）。
  網址：`https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/名稱/名稱_diff_1k.jpg`，法線把 `diff` 換成 `nor_gl`，粗糙度換成 `rough`。
- 用 `sharp` 轉成 1024 與 512 兩組 WebP，放 `public/textures/hi`、`lo`。合計電腦版 5 MB 內、手機版 1.5 MB 內。
- 若執行環境連不到這兩個網站，不要重試：用 `sharp` 寫小腳本產生木紋與粉刷貼圖，並在 PROGRESS.md 記一行。
- 家具用程式建模，邊緣加 1～2 公分倒角（`RoundedBoxGeometry`），這是半寫實感的關鍵。重複的椅子、長椅用 `InstancedMesh`。

## S5 人物

**已備妥工具，不要重寫。** 來源 Microsoft Rocketbox（MIT 授權），25 名以上角色與動作都已實測轉檔成功。

```
npm i -D fbx2gltf @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer sharp
node tools/build-models.mjs        # 約 5 分鐘，需能連 raw.githubusercontent.com
```
產出：`public/models/hi`（電腦，合計約 15 MB）、`lo`（手機，約 7 MB）、`anim`（約 5 MB）。依場景只載入需要的角色。角色對照在 `tools/cast.json`。`LICENSE-Rocketbox.md` 必須跟著發布，製作名單也要標示。

載入要點
- `GLTFLoader().setMeshoptDecoder(MeshoptDecoder)`；同一模型重複使用時用 `SkeletonUtils.clone`。
- 骨架節點名稱載入後空白會變底線：`Bip01_Pelvis`、`Bip01_Head`。
- 蒙皮網格設 `frustumCulled = false`，或自行更新包圍球。
- 角色載入後面向 +Z；身高約 1.7～1.8。

外觀調整（在台灣的法庭）
- 髮色調成黑或深棕（材質名 `opacity` 乘深色即可；頭皮在 `head` 貼圖上，需要時再處理），瞳色深棕。
- 移除或蓋掉衣服上的外國警徽、英文字。法警改深藍色制服。
- 被告出庭穿素色便服。家屬穿深色素面上衣。

**法袍**：`robe: true` 的角色已經有名為 `robe` 的網格，帶 `_robe` 屬性。鑲邊顏色執行時設定：

```ts
function robeMaterial(trim: string) {
  const m = new THREE.MeshStandardMaterial({ color: '#0b0b0e', roughness: 0.82, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.uniforms.uTrim = { value: new THREE.Color(trim) };
    s.vertexShader = 'attribute vec2 _robe; varying vec2 vRobe;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRobe = _robe;');
    s.fragmentShader = 'uniform vec3 uTrim; varying vec2 vRobe;\n' + s.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\nif (vRobe.y < 0.0) discard;\nfloat w = fwidth(vRobe.x); diffuseColor.rgb = mix(uTrim, diffuseColor.rgb, smoothstep(1.0 - w, 1.0 + w, vRobe.x));');
  };
  m.customProgramCacheKey = () => 'robe';
  return m;
}
```
顏色起點：法官 `#1b3f94`、檢察官 `#4a2670`、律師 `#ecebe6`、公設辯護人 `#1b5a36`、書記官 `#0b0b0e`、庭內通譯 `#a98a5a`。
限制：坐姿時下襬會穿過大腿，坐著的角色都在桌後，看不到；若鏡頭會拍到，坐下時隱藏 `robe` 的下襬。

## S6 動作

檔名前綴 `m_`、`f_` 依模型性別。待機類用 `LoopPingPong`，每個角色隨機起始時間與 0.9～1.1 倍速。切換用 0.3 秒 crossfade。

| 狀態 | 動作 |
|---|---|
| 坐在桌後（法官、檢辯、書記官） | `sit_table_idle_neutral_01`，偶爾插入 `sit_table_idle_look_around`、`sit_table_gestic_thoughtful` |
| 坐著（證人、旁聽、家屬） | `sit_chair_idle_neutral_01`、`sit_chair_idle_look_around` |
| 緊張（只有男版） | `m_sit_table_idle_nervous_01`、`m_sit_chair_idle_nervous_01` |
| 站立說話 | `gestic_talk_neutral_01/02`、`_relaxed_01`、`_nervous_01`、`_sad_01` |
| 站立聆聽、點頭、搖頭 | `gestic_listen_neutral_01`、`_accept_01`、`_deny_01` |
| 翻卷 | `documents_idle` |
| 起立、坐下 | `sit_stand_up_table_left`、`sit_down_table_left`、`sit_stand_up_chair_01`、`sit_down_chair_01` |
| 走路 | `walk_neutral` |

臉部（在 `mixer.update` **之後**每格疊加，否則會被動作蓋掉）
- 說話：`Bip01_MJaw` 繞自身 Z 軸 0～+8°，配合文字節奏開合。+Z 是張嘴，−Z 會閉過頭。
- 眨眼：`Bip01_LEyeBlinkTop`、`Bip01_REyeBlinkTop` 的 `position.x` 減 0.010，約 0.12 秒來回，每 3～6 秒一次。這兩根骨頭要**位移**，旋轉沒有作用。
- 視線：頭部骨頭朝說話者緩慢轉動，水平不超過 40°。

起立規則：在庭之人陳述時起立、說完坐下，法官除外；審判長入庭與宣判時全體起立。

## S7 鏡位

| 代號 | 位置 → 看向 | 視角（橫式／直式） | 用途 |
|---|---|---|---|
| `bench` | (0, 1.95, −9.2) → (0, 0.95, −2.5) | 50／62 | 玩家當審判長的主視角。隱藏玩家自己的人物、椅子、螢幕、名牌 |
| `judges` | (0, 1.7, −3.2) → (0, 1.35, −7.9) | 42／60 | 其他角色看法官 |
| `gallery` | (0, 2.6, 6.3) → (0, 0.95, −6) | 50／62 | 開場與宣判全景 |
| `defense` | (−0.6, 1.5, −4.6) → (−3.65, 1.2, −3.5) | 42／60 | 辯護人與被告 |
| `witness` | (0.9, 1.5, −4.9) → 證人的臉 | 36／46 | 證人說話 |
| `prosecutor` | (0.7, 1.5, −4.5) → 檢察官的臉 | 36／46 | |
| `defender` | (−0.7, 1.5, −4.5) → 辯護人的臉 | 36／46 | |
| `defendant` | (−0.7, 1.5, −3.2) → 被告的臉 | 36／46 | |
| `victim` | (1.1, 1.45, −1.9) → 訴訟參與人的臉 | 36／46 | |

後六個鏡位的看向點再往下移「距離 × tan(視角 ÷ 2) × 0.22」，直式用 0.42，臉才會落在畫面上方、不被對話框蓋住。還沒有人物時，臉高先用：坐在地面 1.3、站著 1.6。
鏡頭切換用 0.6 秒緩動；`prefers-reduced-motion` 時直接切換。

## S8 介面

- 下方對話框：說話者姓名與職稱、文字、繼續鈕。選項直排，每個高度至少 48px。
- 上方細條：目前程序步驟（例如「調查證據：證人蔡萬壽」）、日期。
- 右上角三個鈕：案卷、紀錄、設定。案卷依角色權限顯示內容。
- 異議：畫面邊緣出現倒數，中間顯示原問句與異議理由，下面兩個大按鈕。
- 視覺：深色半透明面板、米白文字、只用一個強調色（低彩度金褐）。字型用系統字型堆疊：`"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif`。
- 不要用美式法庭的天平、羅馬柱裝飾。

## S9 聲音（P15 再做）

法槌、翻卷、椅子、低頻環境音，全部用 WebAudio 合成或 CC0 音檔，預設開啟並可關閉。第一版不做配音。

## S10 效能預算

| 項目 | 手機 | 電腦 |
|---|---|---|
| 第一個可玩場景的下載量 | ≤ 12 MB | ≤ 25 MB |
| 同場角色 | ≤ 16，旁聽人改用靜態或低更新率 | ≤ 24 |
| draw calls | ≤ 150 | ≤ 300 |
| 像素比上限 | 1.5 | 2 |
| 目標 | 30 fps | 60 fps |

自動分級：開場測兩秒，低於 24 fps 就降一級（關陰影 → 降像素比 → 遠處角色停止動作）。提供手動切換。
