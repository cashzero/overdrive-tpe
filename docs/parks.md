# 公園

## 檔案
- `src/parks_data.js`：產生檔，不要手改。`PARK_SITES` 是立體公園配置（40 座）。地圖上不標示公園（2026-12-31 使用者決定）。
- `tools/parks_build.py`：由 OSM、衛星圖與 `assets/map.json` 算出上面的資料，約 70 秒。
  `data/work/v2_all/.venv/bin/python tools/parks_build.py data/work/parks_1231`（venv 與資料夾都在主目錄的 `data/work`，不進 git）。
- `tools/parks_fix.json`：逐座例外（`skip` 不做、`flat` 不做立體、`noplay` 沒有遊戲場、`water`／`hall`／`lawn` 以衛星圖像素指定、`fence` 臨路為鐵欄杆、`garden` 大園區）。
- `src/lm_parks.js`：共用元件與建置。遊具 `pkTower`／`pkSwing`／`pkSpring`、遊戲場 `pkPlay`、座椅 `pkBench`、涼亭 `pkShelter`、公廁 `pkWC`、球場 `pkCourt`、圍牆 `pkFence`、園名石 `pkSign`。
- `src/lm_garden.js`：植物園、士林官邸、客家文化公園的館舍，依 `bl` 第三欄的樣式名呼叫；溫室 `gdGreen`、斜屋頂平房 `gdLodge`、荷花池 `gdLotus` 可重用。
- `src/lm_youth.js`：青年公園，手寫配置（不經 `parks_build.py`）。欄位 `YXQ` 與 `PARK_SITES` 同格式，步道、湖、樹、燈椅仍走 `pkBuild`；園區縮為約 0.53 倍，設施照實際大小。
  可重用元件：`ktMast` 球場高桿燈、`ktStand` 有頂看台、`ktNet` 護網、`ktTennis` 網球場列、`ktPool` 泳池、`ktZig` 石欄曲橋、`ktClock` 花鐘土丘、`ktShell` 半圓殼音樂臺、`ktBench` 長椅陣列。
- `src/lm_wanhua.js`：光復橋的塔柱與斜索，`whStay` 可用於其他門形塔斜張橋。
- `src/hud.js` 的 `MAPA`：小地圖與全圖的機場範圍、停機坪、滑行道、跑道色塊；機場不影響遊戲，配色只要看得出來，不要明顯。

## 改地圖之後
道路、人行道或建物位置有變時要重跑 `parks_build.py`，再跑重疊檢查。`rm` 用建物首點座標比對，建物資料變了就會失效。
整批重跑會讓每一座的樹和座椅都重新亂數擺放。只有一座受影響時，重跑後只取那一座貼回原檔（2027-01-01 綠湖公園就是這樣換的，寶中路改線後公園角落壓到車道）。

## 尚未比對或推定
- 臨遊戲道路的 18 座有做街景與遊戲並排；其餘 21 座只對照衛星圖，街景未比對。
- `parks_build.py` 的輸出會在每座後面列出「推定」項目（OSM 與衛星圖看不出來、依版面補上的廣場、遊戲場、涼亭或步道）。
- 館舍立面依衛星圖屋頂與既有知識製作，沒有近距離街景可對。
- 國立歷史博物館在遊戲中會落在南海路車道上，沒有做。
- 民族公園在花博工地圍籬內，沒有做。
- 青年公園（2027-01-01）：音樂臺、水運館正面、花鐘、九曲橋、圖書館、看台後牆、溫室照街景製作；
  水運館其餘三面、戶外泳池區立面、風雨球場、計分板、草坪旁的兩層館舍只對照衛星圖，高度為推定。
  放不下而沒做：高爾夫練習場、第二座訓練池、西南戲水區、兩面網球場、戶外籃球場只留一座、棕櫚圓環、滑輪場；棒球場以外的草地與步道縮短。

## 單獨重做一座與手動對位（2027-01-01）

- `ONLY=公園名 python tools/parks_build.py <資料夾>`：只更新這一座，其他座原樣保留。
- `tools/parks_fix.json` 可加：`aff`（直接指定實地→遊戲的對應，用在換算場變形太大的地方）、`box`（只取這個範圍，矩形或多邊形，遊戲座標）、`poly`（自訂範圍，實地公尺；OSM 沒畫公園範圍時用）、`lawnr`（草坪，實地公尺）。範例是石潭公園與石潭公園北側。
