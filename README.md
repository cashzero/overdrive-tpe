# TAIPEI OVERDRIVE

以濃縮版台北盆地與周邊山道為舞台的原創 3D 開放世界瀏覽器駕駛遊戲。直接在瀏覽器中開上台北街頭、高架快速道路、國道 1 號、陽金公路與北宜公路，自由漫遊或參加各式賽事。

## 特色

- **濃縮版台北路網與山道**：依真實路網濃縮約 0.45 倍建構，涵蓋台北市區街道（招牌、騎樓、機車格、椰林大道）、市民與建國高架、國道 1 號、國道 3 號甲線、士林、天母、北投與陽明山主要道路（中山北路、仰德大道、行義路、泉源路、平菁街）、內湖、文山與新店（水源快速道路經環河路接北宜公路）、陽金公路（小油坑、馬槽橋至金山海岸）與北宜公路（坪林、石牌縣界、九彎十八拐至頭城）。主要道路、快速道路與交流道匝道依 OpenStreetMap 線形與街景量測的高度建構，不加入現實中不存在的道路；幹道車行地下道、台北橋與仁愛路、信義路的單行斷面也依實際配置製作；出口門架、直式出口牌、隔音牆與遮光柱的內容、樣式與左右側依街景還原；濃縮只縮短直線路段，車道寬度與車道數維持實際。松山機場周邊建物依禁限建高度壓低樓層。
- **台灣常見車隊與世代車款**：47 款可駕駛汽車與 6 款速克達，預設全部擁有（含多世代 Toyota Altis / Camry / RAV4、Honda Fit / CR-V、Ford Focus、Nissan Tiida / Livina、Tesla Model 3 / Model Y（改款前與 Juniper）、Audi RS 6 Avant、BMW M2 / M3 / X1 / X3、Porsche 911 Carrera S / Macan GTS / Cayenne 等），另有計程車、貨卡、HINO 700 水泥攪拌車、FUSO Fighter 壓縮式垃圾車、公車與速克達車流；支援自訂烤漆與車牌號碼，電動車使用電動車專用車牌。
- **賽事與探索**：
  - 15 場賽事（8 場競速、1 場北宜一對一對決、6 場計時賽）
  - 19 處測速照相、區間測速與甩尾區挑戰
  - 42 處可解鎖並快速移動的地標、36 盞可收集天燈與技巧連鎖系統
- **完整駕駛與拍照體驗**：120 Hz 車輛物理、倒帶、日間時間流動、晴天與陰天、照片模式、多視角切換，支援鍵盤、手把與行動裝置觸控操作。

## 目前範圍

- 只開放白天，天氣為晴天與陰天；夜間與雨天之後再開放。
- 機車只出現在車流與路邊停車，還不能駕駛；街上沒有行人。
- 地圖以北北基為目標，尚未完成的區域在全圖上標示「施工中」；通往三重、永和的橋頭匝道目前以施工圍籬封閉。
- **TODO（車輛調校與改裝）**：已於內部預留四種輪胎配方（`TIRES`／`tireSpec`，如通勤車配節能舒適胎、性能車配性能街胎）、五段懸吊剛性（`SUSPS`／`suspSpec`）與每車存檔欄位（`PRO.d.tire`／`PRO.d.susp`），後續將開放車庫換胎、輪圈、煞車、懸吊與動力調校改裝；目前先在車庫與預覽頁顯示各車原廠輪圈／輪胎尺寸、變速箱檔位與懸吊配置，且輪圈尺寸與懸吊剛性皆直接參與物理運算。

## 本機執行

開發版可直接透過任意靜態 HTTP 伺服器開啟 `index.dev.html`（無須打包即可遊玩）：

```bash
git clone git@github.com:cashzero/overdrive-tpe.git
cd overdrive-tpe
python3 -m http.server 8000
```

接著在瀏覽器開啟 <http://localhost:8000/index.dev.html> 即可上路。

其他開發預覽頁：
- `dev_cars.html`：全車隊 3D 模型、LOD、烤漆、頭尾燈與局部特寫檢視器
- `dev_world.html`：場景與路網除錯檢視器
- `map_view.html`：完整 3D 地圖檢視器（無車輛，可縮放、轉動、鳥瞰），地圖開發用，見 [docs/map-viewer.md](docs/map-viewer.md)

## 操作方式

### 鍵盤

| 按鍵 | 功能 |
|---|---|
| `W` `S` / `↑` `↓` | 油門、煞車（停穩後按住倒車） |
| `A` `D` / `←` `→` | 左右轉 |
| `Space` | 手煞車 |
| `Q` / `E` | 降檔 / 升檔（手排模式） |
| `R` | 倒帶 |
| `T` / `Backspace` | 拖回最近道路 |
| `C` | 切換視角（跟車近／遠、引擎蓋、保險桿） |
| `V` | 後視鏡／往後看 |
| `L` / `H` | 大燈 / 喇叭 |
| `M` | 全圖與快速移動 |
| `G` | 車庫 |
| `F` | 照片模式 |
| `N` / `B` | 切換電台 |
| `Esc` / `P` | 暫停選單 |

同時支援標準遊戲手把（GamePad API）與觸控螢幕操作。

## 打包與測試

### 執行測試（需要 Node.js 22+）

```bash
node tools/test_fleet.mjs
node tools/test_handling.mjs
node tools/test_bumps.mjs                                 # 路面起伏與伸縮縫
node --max-old-space-size=9000 --max-semi-space-size=128 tools/check_overlap.mjs   # 模型重疊靜態檢查，約 2 分鐘、記憶體約 6 GB
node tools/check_overlap.mjs --box x0,z0,x1,z1            # 只檢查範圍內（遊戲座標），約 10 秒；要先跑過一次全圖檢查
node tools/shots.mjs jobs.json 輸出夾 --box x0,z0,x1,z1   # 只載入範圍內的場景截圖
node tools/shots.mjs jobs.json 輸出夾 --port N --page index.html  # 截打包後的網頁版
```

重疊檢查須為 0 處（樹與樹之間不計）。

### 路標與路側設施

國道、快速道路的指示標誌（`src/signs_data.js`）與隔音牆、遮光設施、防撞桿（`src/roadside.js`）依 Google 街景目視抄錄成資料表，再由程式自行繪製，不含街景影像。100 處出口中 86 處依街景抄錄，其餘 14 處看不到牌面，改用 OSM 出口編號與目的地。

### 修改地圖

地圖採分層製作：高快速道路與交流道 → 幹道與地標 → 次要街道 → 建物。工具與中間檔都在 `data/work/v2`（不納入 git 追蹤），檢查通過後才同步到 `assets/` 與 `src/`。修正路段、新增街道或擴充範圍，請照 [地圖製作標準流程](docs/map-sop.md)；設計理由見 [研究結論](docs/map-research.md)。

### 打包發佈版

```bash
node tools/build.mjs <esbuild 路徑> <python 路徑> <字型目錄>
```

Python 需安裝 fonttools 與 brotli（專案的 `.venv` 已包含）；字型目錄需放入 `NotoSansTC_wght.ttf` 與 `WDXLLubrifontTC-Regular.ttf`。

輸出位置（不納入 git 追蹤）：
- `dist/taipei-overdrive.html`：所有程式、字型與素材皆內嵌的單一離線 HTML 檔
- `dist/web/`：適合部署至靜態網站的分檔版本

## 目錄結構

```text
.
├── index.dev.html   # 開發版進入點
├── dev_cars.html    # 車輛模型預覽工具
├── dev_world.html   # 世界場景除錯頁
├── map_view.html    # 3D 地圖檢視器（地圖開發用）
├── docs/            # 地圖製作標準流程與研究結論
├── src/             # 遊戲核心（渲染、物理、道路、車流、賽事、HUD、音效）
├── assets/          # 地圖資料、高度圖、車輛 GLB 模型、材質與介面圖檔
└── tools/           # 重疊檢查、截圖、車輛建模、貼圖打包、發佈打包與測試腳本
```

## 資料來源與第三方授權

本專案程式碼採 MIT License 釋出；地圖資料、地形、3D 模型、材質與字型等第三方資源仍依其原始授權條款使用：

- 地圖資料：© OpenStreetMap contributors（ODbL，Geofabrik 台灣擷取）
- 地形：AWS Open Data Terrain Tiles（Terrarium）
- 路邊停放機車模型：hadiamirudin（Sketchfab / Objaverse，CC BY 4.0，經修改）
- 地面、樹皮與山區植栽：Poly Haven（CC0）
- 混凝土、磚面等材質：ambientCG（CC0）
- 行人（目前未啟用）：MakeHuman / MPFB 社群素材（CC0）
- 樹木：ez-tree，Dan Greenheck（MIT）
- 引擎與壓縮函式庫：three.js、meshoptimizer（MIT）
- 字型：WD XL 滑油字 TC、Noto Sans TC（SIL OFL）

> 本作為原創網頁遊戲，與任何既有賽車遊戲品牌、汽車廠或台北市政府無關；地圖經濃縮簡化，請勿作為真實導航用途。

## 授權條款

程式碼採用 [MIT License](LICENSE)。
