# 山林繪製方案

套用：`python3 patches/woods/apply.py <專案根目錄>`（加 `--check` 只檢查不寫入）。
會新增 `src/woods.js`，修改 `src/props.js`、`src/world.js`、`index.dev.html`、`tools/check_overlap.mjs`，原檔備份到 `.woods-backup-*`。

## 做法

近、中、遠都由同一批 3D 樹模型產生，所以形狀與顏色一致。

| 距離（高畫質） | 畫法 |
|---|---|
| 0–64 m | 3D 樹 |
| 50 m–1.45 km | 替身圖：同一棵樹從 12 個方位 × 2 個仰角預先拍好，依視角混合相鄰方位 |
| 更遠 | 地表貼圖：同一批樹的俯拍圖 |

低畫質的替身圖到 700 m 為止。

## 避免「樹一直在變」

- 每棵樹的位置、大小、樹種、顏色由世界座標決定，換畫法時不變。
- 換手有重疊帶：替身圖先完整出現，3D 樹才退場；淡化的遮罩固定在樹上，不隨鏡頭移動。
- 遠處減量不是整批消失：每棵樹有固定順位，隨距離連續縮小退場，留下的樹略微放大補上覆蓋率。

## 參考

- Croteam，Serious Sam 4，GDC 2019：https://gpuopen.com/gdc-presentations/2019/gdc-2019-agtd2-4-million-acres-serious-sam-4.pdf
- octahedral-impostor（three.js，僅參考，未使用其程式碼）：https://github.com/agargaro/octahedral-impostor
- Cook 等人，Stochastic Simplification of Aggregate Detail，2007

## 調整

參數都在 `woods.js` 開頭的 `WOOD`：`N0/N1` 是 3D 與替身圖的換手距離，`R0/R1` 是替身圖的退場距離，`uk/ub` 是替身圖的光照校色。
