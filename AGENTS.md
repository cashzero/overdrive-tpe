# 給 agent 的說明

- 一律用繁體中文回覆與撰寫文件。
- 動到地圖、道路、交流道、匝道之前，先讀 [docs/map-sop.md](docs/map-sop.md) 並照流程做；背景與試過的做法在 [docs/map-research.md](docs/map-research.md)。
- 地圖開發一律用地圖檢視器（`map_view.html`）查看與核對外觀，用法見 [docs/map-viewer.md](docs/map-viewer.md)。
- 程式要指到某個路口或分區時用 `PLACE`（路名），不可寫死座標；規則與檢查見 [docs/map-anchors.md](docs/map-anchors.md)。
- `data/base/map.json` 是唯讀正本。不要重新從 OSM 匯入整張地圖，也不要用 `OSM_UNLOCK=1`，除非使用者同意。
- 可能有其他 agent 同時在改這個專案。寫檔前先重讀，不要覆蓋或還原別人的修改。
- 沒和街景並排對照過的路段，一律回報「未比對」，不可說完成。
- **放置或製作場景道具（Prop）與地景時，必須優先重用既有高品質系統與素材**（例如：`M['park']` 停車格與 `FLEET` 實車、`road.js` 的 `Hedges` 綠籬／花草／修剪球、`props.js` 的 `M.sig`／`M.xs` 號誌與 `WD.busSt` 候車亭、`guide.js` 路標、`lm_kit.js` 共用建築／景觀元件）。確需新建素材時，必須比照既有元件設計成未來可重用的結構，且視覺品質必須達到專案既有水準，嚴禁以簡陋幾何色塊、假方塊車、平板假草或空白標誌交差。
- 未經使用者要求，不要 commit 或 push。
