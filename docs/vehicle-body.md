# 乘用車車身建模

## 由哪裡調整造型

`tools/passenger.mjs` 組合車型資料、車身測站、玻璃和外掛零件。長度採公尺，X 軸指向車側，Y 軸向上，Z 軸指向車頭。`taxi` 沿用 `sienta` 的外形，輪胎則讀取自己的規格。商用車與機車仍各自生成車身。

| 要調整的部位 | 資料或函式 |
| --- | --- |
| 車頂拱度、頂角、輪拱、門板凹度和肩線 | `tools/body_sections.mjs` 的 `profiles`。這六個數值使用毫米，是造型近似值 |
| 車長方向的輪廓、玻璃起訖與輪軸 | `tools/passenger.mjs` 的 `stations`、各車的 `shape` 和 `src/fleet.js` 的車型定義 |
| 門板與葉子板寬度 | `bodySections()` 的 `width0` 提供未收角斷面，`width` 加上車頭、車尾的收角 |
| 車頂與座艙轉角 | `tools/shell.mjs` 的 `corner`。兩端與側窗上緣及頂面使用相同測站和端點法線 |
| 門板反光 | `shell()` 提供 `sideNormal` 給 `tools/ends.mjs` 的車側網格和 `tools/door.mjs` 的門縫。修改門板曲率時一起查看門縫 |
| 前後輪圈與胎寬 | `wheelSizes()` 讀取 `carSpec(id)` 的預設等級，保留車輪外緣及物理樞軸。胎寬變化會連動輪室內襯和底板寬度 |

每款車共用一份 GLB。遊戲中改選其他等級不會自動換上另一組輪圈網格。

## 檢查反光與細節層級

開啟 [車輛檢視器](../dev_cars.html?car=golf&zebra=1)，或勾選「鈑金檢查」。檢視器會略過車漆額外的法線修飾，以網格法線顯示黑白反光條紋。拖曳視角讓條紋掃過車頂、車柱與門縫，觀察是否突然中斷。車門把手與刻意設計的折線仍會改變反射方向。

切換「最高細節」、「近距車流」、「遠距車流」，保持同一視角。近景的門板與門檻依曲率和邊長細分。遠景沿肩線分排取樣，法線從較寬的斷面估算。若只有遠景出現大片三角形亮斑，可先檢查 `flank()` 的 `farSeeds`。取消勾選後再看實際車漆與玻璃的交界。

「停放中距」是停放車專用的中間級，由近景網格自動簡化，行駛中的車不使用。切換距離在 `src/cars.js` 的 `PARK_LOD`，簡化誤差在 `tools/build_fleet.mjs` 的 `MID`。車窗、黑框與車身是只差數毫米的疊層，放寬 `body` 前先確認側窗、前擋與黑色車頂沒有露出車身色。

## 重建與測試

在專案根目錄執行。將第一個參數換成裝有建模依賴的目錄，版本見 `tools/build_fleet.mjs` 檔頭。以下命令會覆寫指定車款的 GLB。

```sh
node tools/build_fleet.mjs /tmp/tpe-deps golf,yaris90,camry,m3 --jobs 4
node tools/test_fleet.mjs
node tools/test_handling.mjs
```

`checkPassenger()` 從遊戲解碼的模型量測四輪胎寬、輪圈半徑、接地高度與中央車頂接縫。可駕駛車另外檢查門板中央的三角形邊長。這些檢查涵蓋指定區域，車柱末端、鈑金折線及玻璃包邊仍需目視確認。
