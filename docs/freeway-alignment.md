# 國道減線交接檢查

2026-12-29。正式地圖版本見[修正紀錄](freeway-corrections.md)。國一 21 處、國三 18 處、汐五高架 7 處。這次只檢查主線減線，未改圖。

直行線以內側橋緣為基準，保留車道中心距內緣為 0.725＋3.5×（車道序號＋0.5）公尺，序號從零開始。前後共用同一個橋面斷面，減線不會讓直行線整排跳動。這不保證出口標線和實地一致。

優先檢查國三南下 906、1314，國三北上 1145、汐五北上 636。這四處外側實線在匝道接手前急折。另見國一北上 1460 及國三北上 852 的外側標線異常。位移以橋面全寬扣除路肩的相鄰節點差估算，僅描述白線，不代表路面消失。

點選橋面與節點可開啟正式版地圖檢視器的本機截圖，行車方向由左往右。匝道欄列出 check_join.py 投影在減線前後約 12 公尺內的匝道編號和中心橫差（公尺），正值偏右。空欄表示此範圍無配對。街景取自同段或鄰近取景，與俯視圖並排目視。未能對準減線位置的只記錄遊戲幾何，實地未比對。

| 方向 | 橋面／節點 | 線數 | 匝道（橫差） | 街景 | 觀察 |
|---|---|---|---|---|---|
| 國一南下 | [0／18](../data/work/v2/data/work/fw1229/map/d0_18.jpg) | 3→2 | 102（+0.26） | [F198](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.074414,121.6547&heading=255&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國一南下 | [0／287](../data/work/v2/data/work/fw1229/map/d0_287.jpg) | 5→3 | — | [V003](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.067529,121.632348&heading=252&pitch=-8&fov=94) | 遊戲連收兩線，街景拍到下游，減線起點未比對 |
| 國一南下 | [0／462](../data/work/v2/data/work/fw1229/map/d0_462.jpg) | 4→3 | 117（-0.03） | [AM508](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.063911,121.599189&heading=264&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國一南下 | [0／532](../data/work/v2/data/work/fw1229/map/d0_532.jpg) | 4→2 | 122（+0.03） | [L015](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.06396,121.594784&heading=277&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國一南下 | [0／684](../data/work/v2/data/work/fw1229/map/d0_684.jpg) | 3→2 | — | [F124](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.068899,121.580568&heading=292&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國一南下 | [0／1138](../data/work/v2/data/work/fw1229/map/d0_1138.jpg) | 3→2 | 107（-0.05） | [F121](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.072698,121.533073&heading=273&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國一南下 | [0／1340](../data/work/v2/data/work/fw1229/map/d0_1340.jpg) | 4→3 | 66（-0.04） | [V010](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.077727,121.516287&heading=282&pitch=-8&fov=94) | 俯視未見明顯錯位，精確減線點未比對 |
| 國一南下 | [0／1366](../data/work/v2/data/work/fw1229/map/d0_1366.jpg) | 4→3 | 69（+0.17） | [L034](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.077989,121.514326&heading=275&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國一南下 | [0／1450](../data/work/v2/data/work/fw1229/map/d0_1450.jpg) | 5→4 | — | [F122](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.078263,121.507889&heading=267&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國三南下 | [1／92](../data/work/v2/data/work/fw1229/map/d1_92.jpg) | 4→2 | 47（+0.01） | [AM437](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.07961,121.647807&heading=189&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國三南下 | [1／410](../data/work/v2/data/work/fw1229/map/d1_410.jpg) | 4→3 | — | [F219](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.052042,121.629983&heading=236&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國三南下 | [1／655](../data/work/v2/data/work/fw1229/map/d1_655.jpg) | 5→3 | — | [F047](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.035293,121.619925&heading=233&pitch=-6&fov=78) | 街景右側有分流，遊戲此處收窄，分流點未比對 |
| 國三南下 | [1／712](../data/work/v2/data/work/fw1229/map/d1_712.jpg) | 5→4 | — | [AM453](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.033147,121.6164&heading=238&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國三南下 | [1／750](../data/work/v2/data/work/fw1229/map/d1_750.jpg) | 4→3 | — | [F103](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.030108,121.611238&heading=238&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國三南下 | [1／906](../data/work/v2/data/work/fw1229/map/d1_906.jpg) | 4→3 | 78（-0.04） | [W03](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.004648,121.595419&heading=191&pitch=-7&fov=100) | 出口前白線急折，約 6.0 m 內向內 3.1 m |
| 國三南下 | [1／997](../data/work/v2/data/work/fw1229/map/d1_997.jpg) | 4→3 | — | [W07](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.998536,121.594039&heading=191&pitch=-7&fov=100) | 俯視未見明顯錯位，精確減線點未比對 |
| 國三南下 | [1／1314](../data/work/v2/data/work/fw1229/map/d1_1314.jpg) | 4→3 | 36（+0.06） | [AM260](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.974682,121.555377&heading=233&pitch=-6&fov=78) | 出口前白線急折，約 6.0 m 內向內 2.6 m |
| 國三南下 | [1／1395](../data/work/v2/data/work/fw1229/map/d1_1395.jpg) | 4→3 | — | [V059](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.970505,121.55089&heading=215&pitch=-8&fov=94) | 遊戲洞外、街景洞內，同點未比對 |
| 國三北上 | [2／140](../data/work/v2/data/work/fw1229/map/d2_140.jpg) | 4→3 | — | [F048](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.975622,121.557333&heading=62&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國三北上 | [2／218](../data/work/v2/data/work/fw1229/map/d2_218.jpg) | 4→3 | — | [AM244](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.976006,121.57409&heading=85&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國三北上 | [2／356](../data/work/v2/data/work/fw1229/map/d2_356.jpg) | 4→3 | 35（-0.05） | [L072](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.993613,121.593369&heading=12&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國三北上 | [2／543](../data/work/v2/data/work/fw1229/map/d2_543.jpg) | 4→3 | — | [F092](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.009086,121.596751&heading=12&pitch=-6&fov=78) | 洞口受遮擋，同點未比對 |
| 國三北上 | [2／742](../data/work/v2/data/work/fw1229/map/d2_742.jpg) | 4→3 | 37（-0.02） | [F034](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.035008,121.619742&heading=53&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國三北上 | [2／852](../data/work/v2/data/work/fw1229/map/d2_852.jpg) | 5→3 | 41（+0.17） | [V072](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.042231,121.624728&heading=12&pitch=-8&fov=94) | 外側白線先向外再折回，需核對匝道起點 |
| 國三北上 | [2／1049](../data/work/v2/data/work/fw1229/map/d2_1049.jpg) | 4→3 | — | [AM020](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.054186,121.635265&heading=64&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國三北上 | [2／1145](../data/work/v2/data/work/fw1229/map/d2_1145.jpg) | 4→2 | 103（-0.00） | [F162](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.06732,121.644104&heading=15&pitch=-6&fov=78) | 出口前白線斜跨兩線，約 6.1 m 內向內 7.1 m |
| 國三北上 | [2／1356](../data/work/v2/data/work/fw1229/map/d2_1356.jpg) | 4→3 | — | [L083](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.082667,121.648791&heading=16&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 汐五南下 | [9／394](../data/work/v2/data/work/fw1229/map/d9_394.jpg) | 3→2 | — | [L153](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.0691,121.580368&heading=290&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 汐五南下 | [9／597](../data/work/v2/data/work/fw1229/map/d9_597.jpg) | 3→2 | — | [F138](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.071693,121.560977&heading=288&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 汐五南下 | [9／1151](../data/work/v2/data/work/fw1229/map/d9_1151.jpg) | 4→3 | — | [L171](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.077975,121.50325&heading=261&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國一北上 | [12／41](../data/work/v2/data/work/fw1229/map/d12_41.jpg) | 5→4 | 67（+0.49） | [new12](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.07808,121.50972&heading=106&pitch=-10&fov=108) | 主線直行線延續。槽化區出現較晚 |
| 國一北上 | [12／79](../data/work/v2/data/work/fw1229/map/d12_79.jpg) | 4→3 | — | [AM101](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.078067,121.511156&heading=93&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國一北上 | [12／300](../data/work/v2/data/work/fw1229/map/d12_300.jpg) | 4→3 | — | [AM064](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.073446,121.529687&heading=113&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國一北上 | [12／305](../data/work/v2/data/work/fw1229/map/d12_305.jpg) | 3→2 | 60（+0.05） | [L201](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.072888,121.531266&heading=107&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國一北上 | [12／415](../data/work/v2/data/work/fw1229/map/d12_415.jpg) | 4→3 | 64（+0.26） | [Z04](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.073143,121.538536&heading=84&pitch=-7&fov=90) | 第四線接濱江出口，街景已分隔，遊戲槽化區較晚 |
| 國一北上 | [12／481](../data/work/v2/data/work/fw1229/map/d12_481.jpg) | 3→2 | — | [L204](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.073176,121.544288&heading=91&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國一北上 | [12／841](../data/work/v2/data/work/fw1229/map/d12_841.jpg) | 4→2 | 123（-0.01） | [L214](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.06623,121.586745&heading=114&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國一北上 | [12／1054](../data/work/v2/data/work/fw1229/map/d12_1054.jpg) | 4→3 | — | [L218](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.064321,121.603722&heading=82&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國一北上 | [12／1080](../data/work/v2/data/work/fw1229/map/d12_1080.jpg) | 4→3 | — | [F173](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.064965,121.60887&heading=83&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國一北上 | [12／1214](../data/work/v2/data/work/fw1229/map/d12_1214.jpg) | 5→3 | 51（-0.09） | [L226](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.070272,121.637503&heading=53&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
| 國一北上 | [12／1316](../data/work/v2/data/work/fw1229/map/d12_1316.jpg) | 3→2 | — | [F011](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.072288,121.643052&heading=80&pitch=-6&fov=78) | 上方橋面遮擋，同點未比對 |
| 國一北上 | [12／1460](../data/work/v2/data/work/fw1229/map/d12_1460.jpg) | 4→3 | 105（-0.18） | [AM097](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.074841,121.656626&heading=71&pitch=-6&fov=78) | 外側白線突向內折，街景為槽化區 |
| 汐五北上 | [19／11](../data/work/v2/data/work/fw1229/map/d19_11.jpg) | 5→3 | 181（+0.37） | [newwalk12](https://www.google.com/maps/@?api=1&map_action=pano&pano=cx8qk5T3eXc2g1UkevPeAQ&heading=81&pitch=-9&fov=90) | 左 3＋右 2，分流方向相符 |
| 汐五北上 | [19／49](../data/work/v2/data/work/fw1229/map/d19_49.jpg) | 3→2 | — | [W15](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.077928,121.509488&heading=90&pitch=-7&fov=100) | 街景在下層，同點未比對 |
| 汐五北上 | [19／636](../data/work/v2/data/work/fw1229/map/d19_636.jpg) | 3→2 | 53（+0.02） | [V046](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.070867,121.570175&heading=95&pitch=-8&fov=94) | 出口前白線急折，約 5.9 m 內向內 3.4 m |
| 汐五北上 | [19／737](../data/work/v2/data/work/fw1229/map/d19_737.jpg) | 3→2 | — | [F188](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=25.069274,121.578706&heading=110&pitch=-6&fov=78) | 俯視未見明顯錯位，精確減線點未比對 |
