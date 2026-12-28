# 給 agent 的說明

- 一律用繁體中文回覆與撰寫文件。
- 動到地圖、道路、交流道、匝道之前，先讀 [docs/map-sop.md](docs/map-sop.md) 並照流程做；背景與試過的做法在 [docs/map-research.md](docs/map-research.md)。
- 地圖開發一律用地圖檢視器（`map_view.html`）查看與核對外觀，用法見 [docs/map-viewer.md](docs/map-viewer.md)。
- `data/base/map.json` 是唯讀正本。不要重新從 OSM 匯入整張地圖，也不要用 `OSM_UNLOCK=1`，除非使用者同意。
- 可能有其他 agent 同時在改這個專案。寫檔前先重讀，不要覆蓋或還原別人的修改。
- 沒和街景並排對照過的路段，一律回報「未比對」，不可說完成。
- 未經使用者要求，不要 commit 或 push。
