[hk-traffic-pwa](https://dirkarnez.github.io/hk-traffic-pwa)
============================================================
<kbd>[**vscode-web-action**](https://github.com/dirkarnez/vscode-web-action/actions/workflows/vscode-web.yml)</kbd><br>

### TODOs
- [ ] Must have timeout + cancel in `fetch`
- [ ] Statiscally estimate trip time
- [ ] Cache schedule
- [ ] Worker-based timer countdown + background refetch
- [ ] map (use MTR map directly)
- [ ] routing
- [ ] more generic

### Reference
- [markmybytes/lost-in-mtr: Car numbers lookup for MTR trains](https://github.com/markmybytes/lost-in-mtr)
- [HTML Geolocation API](https://www.w3schools.com/html/html5_geolocation.asp)

### Specification
- https://data.etabus.gov.hk/datagovhk/kmb_eta_api_specification.pdf
- https://data.etabus.gov.hk/datagovhk/kmb_eta_data_dictionary.pdf
- https://data.gov.hk/tc-data/dataset/hk-td-tis_21-etakmb

### [MTR](https://www.mtr.com.hk/ch/customer/main/index.html)
- [System Map](https://www.mtr.com.hk/en/customer/images/jp/system_map.png)

### 116
- https://data.etabus.gov.hk/v1/transport/kmb/route-stop/116/inbound/1
- https://data.etabus.gov.hk/v1/transport/kmb/stop/11B2034DDF30617A
- Tak Oi
  - https://data.etabus.gov.hk/v1/transport/kmb/eta/A4C9136D18013389/116/1
  - https://rt.data.gov.hk//v2/transport/citybus/eta/CTB/001703/116
- hung hum
  - https://data.etabus.gov.hk/v1/transport/kmb/eta/11B2034DDF30617A/116/1
  - https://rt.data.gov.hk/v2/transport/citybus/eta/CTB/001475/116
- others
  - https://data.etabus.gov.hk/v1/transport/kmb/stop-eta/11B2034DDF30617A
- https://hkbus.app/zh/route/116-1-quarry-bay-(yau-man-street)-tsz-wan-shan-(central)/001475%2C12
- https://hkbus.app/assets/index-BoqGCewB.js

### F5
- https://www.16seats.net/chi/rmb/r_k36.html

### 37M
- https://www.hkemobility.gov.hk/en/public-transport/gmb

### Taxi
- [的士聯合交易所](https://www.taxixchange.com/taxixchange/callsign.php)
```
在香港，您可以通過多種方式電召的士，包括撥打的士台電話、使用手機應用程式，或者在路邊招手。 以下是一些常用的電召方式：
1. 電話call 台:
市區的士:
九龍的士車主聯會有限公司: 27600411 
新界的士電召服務中心有限公司: 24572266 
新界電召的士聯會有限公司: 26572267 
新興的士電召聯會: 24502288 
新界的士:
85市區/新界八折的士台: 55118770 (亦提供市區的士服務) 
新界的士商會: 2476 4247 
其他電召中心:
衛星的士電召服務中心: 2729 6889 (提供市區及新界的士服務) 
的士台電召中心: 2391 9393 
的士權益(四海)電召中心: 2697 4333 
大嶼山的士:
大嶼山的士聯會: 2984 1328, 2984 1368 
2. 手機應用程式:
香港有多個叫車應用程式，例如：
Uber
DiDi 滴滴出行
HKTaxi
GOGOX (GoGoVan) [部分地區提供call taxi服務]
您可以通過應用程式輸入您的位置和目的地，然後等待附近的司機接單。
3. 在路邊招手:
在合法的停車地點，您可以通過揮手示意的方式，招攬路過的空車。
注意事項:
請確認您所使用的叫車方式是否合法，並留意相關的收費標準。
如果您需要預約的士，建議提前致電電召台或使用手機應用程式預約。
在繁忙時段，特別是下班時間和節假日，可能較難叫到車，建議提前安排。
```
### MTR
- [港鐵 > 港鐵列車服務](https://www.mtr.com.hk/ch/customer/services/service_hours_search.php?query_type=search&station=11)
- https://rt.data.gov.hk/v1/transport/mtr/getSchedule.php?line=TML&sta=DIH
- https://opendata.mtr.com.hk/doc/Next_Train_API_Spec_v1.7.pdf
- https://opendata.mtr.com.hk/doc/Next_Train_DataDictionary_v1.7.pdf
- https://data.gov.hk/en-data/dataset/mtr-data2-nexttrain-data
- [sammyfung/mtrtrain: Hong Kong MTR Train Live Schedule](https://github.com/sammyfung/mtrtrain)
  - [屯馬綫 (TML) 港鐵列車即時班次 | sammy.hk](https://sammy.hk/mtrtrain/)
