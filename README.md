# 刑事法庭模擬器

在電腦和手機瀏覽器玩的 3D 文字冒險遊戲。選擇當法官、檢察官或辯護人，走完一件虛構的台灣殺人案。每個決定都會留下紀錄，最後看到上級審的結果、案件的真相，還有每一章的程序檢討。

> **本遊戲為教學模擬，案件純屬虛構，不是法律意見。**

## 試玩

**點這裡直接玩：https://erickuan940928.github.io/court-sim/**

手機和電腦的瀏覽器都可以，不用登入，也不用安裝。進度會自動存在你用的瀏覽器裡。

另一個網址是 https://claude.ai/artifact/D4jbZeUEkB1yAGJNmiPADi ，內容相同，但是可能看不到 3D 人物。兩個網址的進度不相通。

## 可以玩的章節

**法官**：前兩章共用。第二章決定由誰審判之後，分成兩條路線，都能玩到結局。

| | 三位法官審理 | 國民法官一起審判 |
|---|---|---|
| 第一章 | 搜索票與羈押 | （同左） |
| 第二章 | 準備程序 | （同左） |
| 第三章 | 審判：證人 | 選任國民法官 |
| 第四章 | 審判：鑑定與辯論 | 開審與證據 |
| 第五章 | 評議與判決 | 審判：證人 |
| 第六章 | | 鑑定與辯論 |
| 第七章 | | 評議與判決 |

**檢察官**：目前可以玩第一章「現場與指揮」、第二章「二十四小時」、第三章「起訴或不起訴」、第四章「起訴之後」、第五章「法庭上」、第六章「論告到執行」，可以玩到結局。

**辯護人**：目前可以玩第一章「深夜的電話」、第二章「羈押庭」、第三章「看守所」、第四章「開示與準備」、第五章「法庭上」、第六章「辯論到上訴」，玩得到結局。

另外有一段短練習「第一次開庭」，也可以自由參觀 3D 法庭和偵查庭。

## 在自己的電腦上執行

1. 安裝 [Node.js](https://nodejs.org/)（開發時用的是第 26 版）。
2. 在這個頁面按綠色的「Code」→「Download ZIP」，下載後解壓縮。
3. 打開終端機，切換到解壓縮後的資料夾，也就是看得到 `package.json` 的那一層。
4. 安裝需要的套件，只有第一次要做：

   ```bash
   npm ci
   ```

5. 啟動遊戲：

   ```bash
   npm run dev
   ```

6. 用瀏覽器打開終端機顯示的網址，通常是 `http://localhost:5173/`。要結束時，在終端機按 `Ctrl + C`。

其他指令：

| 指令 | 用途 |
|---|---|
| `npm run check` | 型別檢查、測試、劇本檢查、打包，一次跑完（約三分鐘） |
| `npm run build` | 打包成靜態網頁，放在 `dist` 資料夾 |

## 專案內容

| 資料夾 | 內容 |
|---|---|
| `src/content` | 劇本 |
| `src/engine` | 劇情引擎、存檔 |
| `src/rules` | 法律規則、條文、判決的計算 |
| `src/scene`、`src/ui` | 3D 場景、介面 |
| `public` | 人物模型、動作、貼圖 |
| `tests`、`tools` | 測試、檢查與轉檔工具 |
| `docs` | 規格、法律依據、進度 |

法律內容的基準日是 2026 年 12 月 24 日，之後的修法沒有反映在遊戲裡。

## 素材來源和授權

| 素材 | 來源 | 授權 |
|---|---|---|
| 人物模型與動作（`public/models`） | [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox)，經過轉檔、簡化，部分人物換上法袍 | MIT，Copyright (c) 2020 Microsoft，全文見 [LICENSE-Rocketbox.md](public/models/LICENSE-Rocketbox.md) |
| 貼圖（`public/textures`） | [Poly Haven](https://polyhaven.com/)：American Walnut Veneer、Beige Wall 001、Fabric Leather 01、Marble 01、Oak Veneer 01，經過縮小和轉檔 | [CC0](https://polyhaven.com/license) |
| 法條原文（`src/rules/law-text.json`） | [全國法規資料庫](https://law.moj.gov.tw/) | 政府公布的法律條文 |
| 法庭和偵查庭牆上的標誌（`public/ui/seal-*.webp`） | 司法院、法務部的標誌 | 屬於各該機關，只用來呈現場景，不在本專案的授權範圍內。本遊戲和這兩個機關無關 |
| 3D 程式庫 | [three.js](https://threejs.org/) | MIT |

- 遊戲使用裝置內建的字型，這裡沒有附字型檔。
- 其他開發工具列在 `package.json`，執行 `npm ci` 時才會下載，各自依原本的授權。

## 權利

程式與劇本保留所有權利，第三方素材依各自的授權。
