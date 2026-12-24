#!/bin/bash
# 抓取地圖原始資料到專案內的 data/（不放 /tmp，重開機不會消失）
#   data/osm/taiwan-latest.osm.pbf   OSM 台灣原始檔（© OpenStreetMap contributors，ODbL；Geofabrik 提供）
#   data/dem2/13_x_y.png             地形高程圖磚（AWS Terrain Tiles，terrarium 格式）
# 已存在的檔案不會重抓；加 --update 會改抓最新的 OSM。抓完自動抽取建圖要用的部分。
set -e; cd "$(dirname "$0")/.."; mkdir -p data/osm data/dem2
[ -x .venv/bin/python ] || { uv venv -q .venv; uv pip install -q --python .venv/bin/python numpy scipy pillow shapely osmium mapbox_earcut highspy fonttools brotli; }
F=data/osm/taiwan-latest.osm.pbf; U=https://download.geofabrik.de/asia/taiwan-latest.osm.pbf
if [ ! -s $F ] || [ "$1" = --update ]; then curl -fL -A map-build/1.0 -o $F.part $U; mv $F.part $F; fi
for x in $(seq 6859 6871); do for y in $(seq 3498 3513); do p=data/dem2/13_${x}_$y.png; [ -s $p ] || echo "$p https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/$x/$y.png"; done; done | xargs -r -P 12 -n 2 curl -sSf -m 60 -A map-build/1.0 -o
.venv/bin/python -I tools/extract_osm.py data   # 市區、快速道路、機場、陽金與北宜
.venv/bin/python -I tools/airport.py data       # 松山機場配置
.venv/bin/python tools/north_osm.py data        # 士林、天母、北投、陽明山主要道路
