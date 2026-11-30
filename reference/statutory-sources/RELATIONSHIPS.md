<!-- Generated from relationships.spec.json via HTML/relationships.py. -->

# 法规与标准关系

查阅中国内地建筑项目的规划依据、规范适用、条文废止和文件用途。用于学习和查阅。实际项目须核对所在地、项目类别、审批节点及过渡条款。

复核日期 2026-11-30。连线标签包括整部废止、条文废止、冲突时优先、修订或更新、法定关系、配套适用、适用范围、证据状态。

## 规划指标的项目依据

城市、镇规划区内，以出让方式供地时，规划主管部门依据控规提出规划条件，并将其纳入出让合同。以划拨方式供地时，按相应的用地规划许可路径核对。

<!-- mermaid:id=planning-read-order -->
```mermaid
flowchart LR
  accTitle: 规划指标的项目依据
  accDescr: 地块规划条件来自控规。建筑面积计算与项目计容规则分别核对。
  plan["控规／依法批准的详细规划"]
  conditions["地块规划条件"]
  grant["国有建设用地使用权出让合同"]
  permit["建设工程规划许可证"]
  city["当地适用的规划技术规定"]
  far["项目计容面积及规划指标"]
  civil["GB 55031-2022 §3.1"]
  area["建筑面积"]
  measure["GB/T 50353-2013"]
  plan -->|法定关系 · 作为核定依据| conditions
  conditions -->|法定关系 · 出让时纳入合同| grant
  conditions -->|法定关系 · 结合控规审查| permit
  conditions -->|法定关系 · 核对地块约束| far
  city ---|配套适用 · 核对计容等计算口径| far
  civil -->|法定关系 · 民用建筑强制要求| area
  measure ---|配套适用 · 适用范围内补充计算| area
%% portable-canonical-v2:eyJhY2Nlc3NpYmlsaXR5Ijoi5Zyw5Z2X6KeE5YiS5p2h5Lu25p2l6Ieq5o6n6KeE44CC5bu6562R6Z2i56ev6K6h566X5LiO6aG555uu6K6h5a656KeE5YiZ5YiG5Yir5qC45a-544CCIiwiZGF0YSI6eyJkaXJlY3Rpb24iOiJMUiIsImVkZ2VzIjpbeyJhcnJvdyI6Ii0tPiIsImZyb20iOiJwbGFuIiwibGFiZWwiOiLms5XlrprlhbPns7sgwrcg5L2c5Li65qC45a6a5L6d5o2uIiwidG8iOiJjb25kaXRpb25zIn0seyJhcnJvdyI6Ii0tPiIsImZyb20iOiJjb25kaXRpb25zIiwibGFiZWwiOiLms5XlrprlhbPns7sgwrcg5Ye66K6p5pe257qz5YWl5ZCI5ZCMIiwidG8iOiJncmFudCJ9LHsiYXJyb3ciOiItLT4iLCJmcm9tIjoiY29uZGl0aW9ucyIsImxhYmVsIjoi5rOV5a6a5YWz57O7IMK3IOe7k-WQiOaOp-inhOWuoeafpSIsInRvIjoicGVybWl0In0seyJhcnJvdyI6Ii0tPiIsImZyb20iOiJjb25kaXRpb25zIiwibGFiZWwiOiLms5XlrprlhbPns7sgwrcg5qC45a-55Zyw5Z2X57qm5p2fIiwidG8iOiJmYXIifSx7ImFycm93IjoiLS0tIiwiZnJvbSI6ImNpdHkiLCJsYWJlbCI6IumFjeWll-mAgueUqCDCtyDmoLjlr7norqHlrrnnrYnorqHnrpflj6PlvoQiLCJ0byI6ImZhciJ9LHsiYXJyb3ciOiItLT4iLCJmcm9tIjoiY2l2aWwiLCJsYWJlbCI6IuazleWumuWFs-ezuyDCtyDmsJHnlKjlu7rnrZHlvLrliLbopoHmsYIiLCJ0byI6ImFyZWEifSx7ImFycm93IjoiLS0tIiwiZnJvbSI6Im1lYXN1cmUiLCJsYWJlbCI6IumFjeWll-mAgueUqCDCtyDpgILnlKjojIPlm7TlhoXooaXlhYXorqHnrpciLCJ0byI6ImFyZWEifV0sIm5vZGVzIjpbeyJpZCI6InBsYW4iLCJsYWJlbCI6IuaOp-inhO-8j-S-neazleaJueWHhueahOivpue7huinhOWIkiJ9LHsiaWQiOiJjb25kaXRpb25zIiwibGFiZWwiOiLlnLDlnZfop4TliJLmnaHku7YifSx7ImlkIjoiZ3JhbnQiLCJsYWJlbCI6IuWbveacieW7uuiuvueUqOWcsOS9v-eUqOadg-WHuuiuqeWQiOWQjCJ9LHsiaWQiOiJwZXJtaXQiLCJsYWJlbCI6IuW7uuiuvuW3peeoi-inhOWIkuiuuOWPr-ivgSJ9LHsiaWQiOiJjaXR5IiwibGFiZWwiOiLlvZPlnLDpgILnlKjnmoTop4TliJLmioDmnK_op4TlrpoifSx7ImlkIjoiZmFyIiwibGFiZWwiOiLpobnnm67orqHlrrnpnaLnp6_lj4rop4TliJLmjIfmoIcifSx7ImlkIjoiY2l2aWwiLCJsYWJlbCI6IkdCIDU1MDMxLTIwMjIgwqczLjEifSx7ImlkIjoiYXJlYSIsImxhYmVsIjoi5bu6562R6Z2i56evIn0seyJpZCI6Im1lYXN1cmUiLCJsYWJlbCI6IkdCL1QgNTAzNTMtMjAxMyJ9XX0sImRlc2NyaXB0aW9uIjoi5Z-O5biC44CB6ZWH6KeE5YiS5Yy65YaF77yM5Lul5Ye66K6p5pa55byP5L6b5Zyw5pe277yM6KeE5YiS5Li7566h6YOo6Zeo5L6d5o2u5o6n6KeE5o-Q5Ye66KeE5YiS5p2h5Lu277yM5bm25bCG5YW257qz5YWl5Ye66K6p5ZCI5ZCM44CC5Lul5YiS5ouo5pa55byP5L6b5Zyw5pe277yM5oyJ55u45bqU55qE55So5Zyw6KeE5YiS6K645Y-v6Lev5b6E5qC45a-544CCIiwiaWQiOiJwbGFubmluZy1yZWFkLW9yZGVyIiwia2luZCI6ImZsb3djaGFydCIsInNvdXJjZVNoYTI1NiI6IjI1YzY5MzAwZGQ0NWFiYTZjNmJiNzg4NGZiNTg3MjM2YWM2OWZjNWU2MjIwZmQxY2M1OTc0NzkzYWU1MTA5MmUiLCJzdHlsZXMiOltdLCJ0aXRsZSI6IuinhOWIkuaMh-agh-eahOmhueebruS-neaNriIsInZlcnNpb24iOjF9
```

计容面积和容积率应按项目所在地适用的口径和地块条件核对。跨城市的示例只用于比较。

- [《中华人民共和国城乡规划法》2019年修正，第37–40、45条](https://www.jyg.gov.cn/zrzyj/ztzl/hyxf/art/2026/art_d1561d1ac18b4f9b98c31223bae36e26.html)
- [自然资源部关于加强国土空间详细规划工作的通知（自然资发〔2023〕43号）](https://ghzyj.sh.gov.cn/hyxw/20230331/94d7b2b3e3d94416829532f0a2ef1572.html)
- [上海一网通办，规划申报中的建筑面积与计容面积计算依据](https://zwdt.sh.gov.cn/govPortals/bsfw/item/d7698e0d-5a34-4e48-bc67-df4fe2ed3665)
- [住建部《民用建筑通用规范》GB 55031-2022 公告及附件，第3.1节](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2022/art_17339_767703.html)（2023-03-01 起施行）
- [住建部《建筑工程建筑面积计算规范》GB/T 50353-2013 公告](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2015/art_17339_224960.html)（2014-07-01 起施行）

## 六城规划文件及适用状态

六个城市分别适用本地文件。发布日期、实施日期、过渡条款和文件获取状态都会影响查阅。

<!-- mermaid:id=city-instruments -->
```mermaid
flowchart LR
  accTitle: 六城规划文件及适用状态
  accDescr: 六城各有独立的规划文件。成都2024年规则已有市政府批复，2025年补充规定另有印发通知。
  bjOld["北京｜京规自发〔2018〕11号"]
  bjNotice["北京｜京规自发〔2020〕262号"]
  bjRules["北京｜市规发〔2003〕514号通则"]
  sh52["上海｜政府令第52号（2010）"]
  shRules["上海｜城市规划管理技术规定"]
  shGuide["上海｜2025年应用解释继续适用通知"]
  szNotice["深圳｜2025年11月3日汇总发布公告"]
  szRules["深圳｜城市规划标准与准则（修订汇总版）"]
  gz168["广州｜政府令第168号（2019）"]
  gzRules["广州｜城乡规划技术规定"]
  gzLaw["广州｜国土空间规划条例"]
  cdLetter["成都｜成府函〔2024〕41号"]
  cdRules["成都｜城市规划管理技术规定（2024）用地和建筑分册"]
  cdSupplement["成都｜2025年住宅补充规定"]
  cdNotice["成都｜成自然资规〔2025〕8号印发通知（转载）"]
  hzNotice["杭州｜杭规划资源发〔2026〕4号"]
  hzRules["杭州｜市区城镇建设用地"]
  bjOld ==>|整部废止 · 2018年历史记录| bjRules
  bjNotice -->|修订或更新 · 通则继续有效，相关改革从新规定| bjRules
  sh52 -->|修订或更新 · 修正并重新公布第12号令| shRules
  shGuide ---|配套适用 · 沪规法〔2007〕524号继续适用| shRules
  szNotice -->|修订或更新 · 汇总历次局部修订后重新发布| szRules
  gz168 -->|修订或更新 · 第71号令的第三次修订| gzRules
  gzLaw ---|配套适用 · 条例自2025年12月1日起施行| gzRules
  cdLetter -->|法定关系 · 市政府原则同意公布实施，规则自2024年6月15日起执行| cdRules
  cdNotice -.->|证据状态 · 转载通知援引成府函〔2025〕88号| cdSupplement
  cdSupplement ---|配套适用 · 2025年10月10日起施行| cdRules
  hzNotice -.->|适用范围 · 2026年4月1日起施行| hzRules
%% portable-canonical-v2:eyJhY2Nlc3NpYmlsaXR5Ijoi5YWt5Z-O5ZCE5pyJ54us56uL55qE6KeE5YiS5paH5Lu244CC5oiQ6YO9MjAyNOW5tOinhOWImeW3suacieW4guaUv-W6nOaJueWkje-8jDIwMjXlubTooaXlhYXop4Tlrprlj6bmnInljbDlj5HpgJrnn6XjgIIiLCJkYXRhIjp7ImRpcmVjdGlvbiI6IkxSIiwiZWRnZXMiOlt7ImFycm93IjoiPT0-IiwiZnJvbSI6ImJqT2xkIiwibGFiZWwiOiLmlbTpg6jlup_mraIgwrcgMjAxOOW5tOWOhuWPsuiusOW9lSIsInRvIjoiYmpSdWxlcyJ9LHsiYXJyb3ciOiItLT4iLCJmcm9tIjoiYmpOb3RpY2UiLCJsYWJlbCI6IuS_ruiuouaIluabtOaWsCDCtyDpgJrliJnnu6fnu63mnInmlYjvvIznm7jlhbPmlLnpnanku47mlrDop4TlrpoiLCJ0byI6ImJqUnVsZXMifSx7ImFycm93IjoiLS0-IiwiZnJvbSI6InNoNTIiLCJsYWJlbCI6IuS_ruiuouaIluabtOaWsCDCtyDkv67mraPlubbph43mlrDlhazluIPnrKwxMuWPt-S7pCIsInRvIjoic2hSdWxlcyJ9LHsiYXJyb3ciOiItLS0iLCJmcm9tIjoic2hHdWlkZSIsImxhYmVsIjoi6YWN5aWX6YCC55SoIMK3IOayquinhOazleOAlDIwMDfjgJU1MjTlj7fnu6fnu63pgILnlKgiLCJ0byI6InNoUnVsZXMifSx7ImFycm93IjoiLS0-IiwiZnJvbSI6InN6Tm90aWNlIiwibGFiZWwiOiLkv67orqLmiJbmm7TmlrAgwrcg5rGH5oC75Y6G5qyh5bGA6YOo5L-u6K6i5ZCO6YeN5paw5Y-R5biDIiwidG8iOiJzelJ1bGVzIn0seyJhcnJvdyI6Ii0tPiIsImZyb20iOiJnejE2OCIsImxhYmVsIjoi5L-u6K6i5oiW5pu05pawIMK3IOesrDcx5Y-35Luk55qE56ys5LiJ5qyh5L-u6K6iIiwidG8iOiJnelJ1bGVzIn0seyJhcnJvdyI6Ii0tLSIsImZyb20iOiJnekxhdyIsImxhYmVsIjoi6YWN5aWX6YCC55SoIMK3IOadoeS-i-iHqjIwMjXlubQxMuaciDHml6Xotbfmlr3ooYwiLCJ0byI6Imd6UnVsZXMifSx7ImFycm93IjoiLS0-IiwiZnJvbSI6ImNkTGV0dGVyIiwibGFiZWwiOiLms5XlrprlhbPns7sgwrcg5biC5pS_5bqc5Y6f5YiZ5ZCM5oSP5YWs5biD5a6e5pa977yM6KeE5YiZ6IeqMjAyNOW5tDbmnIgxNeaXpei1t-aJp-ihjCIsInRvIjoiY2RSdWxlcyJ9LHsiYXJyb3ciOiItLi0-IiwiZnJvbSI6ImNkTm90aWNlIiwibGFiZWwiOiLor4Hmja7nirbmgIEgwrcg6L2s6L296YCa55-l5o-05byV5oiQ5bqc5Ye944CUMjAyNeOAlTg45Y-3IiwidG8iOiJjZFN1cHBsZW1lbnQifSx7ImFycm93IjoiLS0tIiwiZnJvbSI6ImNkU3VwcGxlbWVudCIsImxhYmVsIjoi6YWN5aWX6YCC55SoIMK3IDIwMjXlubQxMOaciDEw5pel6LW35pa96KGMIiwidG8iOiJjZFJ1bGVzIn0seyJhcnJvdyI6Ii0uLT4iLCJmcm9tIjoiaHpOb3RpY2UiLCJsYWJlbCI6IumAgueUqOiMg-WbtCDCtyAyMDI25bm0NOaciDHml6Xotbfmlr3ooYwiLCJ0byI6Imh6UnVsZXMifV0sIm5vZGVzIjpbeyJpZCI6ImJqT2xkIiwibGFiZWwiOiLljJfkuqzvvZzkuqzop4Toh6rlj5HjgJQyMDE444CVMTHlj7cifSx7ImlkIjoiYmpOb3RpY2UiLCJsYWJlbCI6IuWMl-S6rO-9nOS6rOinhOiHquWPkeOAlDIwMjDjgJUyNjLlj7cifSx7ImlkIjoiYmpSdWxlcyIsImxhYmVsIjoi5YyX5Lqs772c5biC6KeE5Y-R44CUMjAwM-OAlTUxNOWPt-mAmuWImSJ9LHsiaWQiOiJzaDUyIiwibGFiZWwiOiLkuIrmtbfvvZzmlL_lupzku6TnrKw1MuWPt--8iDIwMTDvvIkifSx7ImlkIjoic2hSdWxlcyIsImxhYmVsIjoi5LiK5rW3772c5Z-O5biC6KeE5YiS566h55CG5oqA5pyv6KeE5a6aIn0seyJpZCI6InNoR3VpZGUiLCJsYWJlbCI6IuS4iua1t--9nDIwMjXlubTlupTnlKjop6Pph4rnu6fnu63pgILnlKjpgJrnn6UifSx7ImlkIjoic3pOb3RpY2UiLCJsYWJlbCI6Iua3seWcs--9nDIwMjXlubQxMeaciDPml6XmsYfmgLvlj5HluIPlhazlkYoifSx7ImlkIjoic3pSdWxlcyIsImxhYmVsIjoi5rex5Zyz772c5Z-O5biC6KeE5YiS5qCH5YeG5LiO5YeG5YiZ77yI5L-u6K6i5rGH5oC754mI77yJIn0seyJpZCI6Imd6MTY4IiwibGFiZWwiOiLlub_lt57vvZzmlL_lupzku6TnrKwxNjjlj7fvvIgyMDE577yJIn0seyJpZCI6Imd6UnVsZXMiLCJsYWJlbCI6IuW5v-W3nu-9nOWfjuS5oeinhOWIkuaKgOacr-inhOWumiJ9LHsiaWQiOiJnekxhdyIsImxhYmVsIjoi5bm_5bee772c5Zu95Zyf56m66Ze06KeE5YiS5p2h5L6LIn0seyJpZCI6ImNkTGV0dGVyIiwibGFiZWwiOiLmiJDpg73vvZzmiJDlupzlh73jgJQyMDI044CVNDHlj7cifSx7ImlkIjoiY2RSdWxlcyIsImxhYmVsIjoi5oiQ6YO9772c5Z-O5biC6KeE5YiS566h55CG5oqA5pyv6KeE5a6a77yIMjAyNO-8ieeUqOWcsOWSjOW7uuetkeWIhuWGjCJ9LHsiaWQiOiJjZFN1cHBsZW1lbnQiLCJsYWJlbCI6IuaIkOmDve-9nDIwMjXlubTkvY_lroXooaXlhYXop4TlrpoifSx7ImlkIjoiY2ROb3RpY2UiLCJsYWJlbCI6IuaIkOmDve-9nOaIkOiHqueEtui1hOinhOOAlDIwMjXjgJU45Y-35Y2w5Y-R6YCa55-l77yI6L2s6L2977yJIn0seyJpZCI6Imh6Tm90aWNlIiwibGFiZWwiOiLmna3lt57vvZzmna3op4TliJLotYTmupDlj5HjgJQyMDI244CVNOWPtyJ9LHsiaWQiOiJoelJ1bGVzIiwibGFiZWwiOiLmna3lt57vvZzluILljLrln47plYflu7rorr7nlKjlnLAifV19LCJkZXNjcmlwdGlvbiI6IuWFreS4quWfjuW4guWIhuWIq-mAgueUqOacrOWcsOaWh-S7tuOAguWPkeW4g-aXpeacn-OAgeWunuaWveaXpeacn-OAgei_h-a4oeadoeasvuWSjOaWh-S7tuiOt-WPlueKtuaAgemDveS8muW9seWTjeafpemYheOAgiIsImlkIjoiY2l0eS1pbnN0cnVtZW50cyIsImtpbmQiOiJmbG93Y2hhcnQiLCJzb3VyY2VTaGEyNTYiOiIwZDZiMzU2YWU4OWE0OWYyNmY1MGEzNGQ1MTI5ODRlZjM0N2ZmMDNiYTI3ZjkyNDNiZmYxNGEyMDZhZjdiOGVjIiwic3R5bGVzIjpbXSwidGl0bGUiOiLlha3ln47op4TliJLmlofku7blj4rpgILnlKjnirbmgIEiLCJ2ZXJzaW9uIjoxfQ
```

深圳发布事实有主管局答复佐证。官方原文链接本次未能直接打开。

成都市人民政府于2024年6月15日以成府函〔2024〕41号原则同意《技术规定（2024）》。西南政法大学馆藏副本第2页载有盖章批复。用地和建筑分册第5.0.5条规定自2024年6月15日起执行。

成都2025年住宅补充规定自2025年10月10日起施行。印发通知转载件载明成自然资规〔2025〕8号，并援引市政府批复成府函〔2025〕88号。主管局官网附件及温江区规划公示可查，主文据全文转载核对。具体项目应核对适用区域及过渡条款。

杭州适用于杭州市区城镇建设用地范围。乡村建设用地（不含农村住房建设）和各县（市）城镇建设用地可参照执行。施行前已依法取得用地证明且尚未规划用地核验的项目按原规定执行，市政府另有规定的除外。

广州配套的规划程序和技术规定有立法起草记录。项目应核对正式发布文件及其适用日期。

- [北京京规自发〔2020〕262号通则继续有效通知及2018年废止通知附件](https://ghzrzyw.beijing.gov.cn/zhengwuxinxi/zcwj/qtwj/202409/t20240911_3864639.html)（2020-07-28 起施行）
- [上海市城市规划管理技术规定（土地使用、建筑管理），第12号令、经第52号令修正](https://ghzyj.sh.gov.cn/nw2522/20231011/cae7434a8d4f4323a0dadfe0dd881421.html)
- [上海关于应用解释继续适用的通知（沪规划资源建〔2025〕131号）](https://ghzyj.sh.gov.cn/nw2510/20250416/a35d987a065540889d901cfc0d1dbf10.html)
- [深圳市规划和自然资源局关于发布《深圳市城市规划标准与准则》（修订汇总版）的公告](https://pnr.sz.gov.cn/gkmlpt/content/12/12471/post_12471240.html)
- [深圳市规划和自然资源局2026年答复，确认汇总版已发布](https://www.sz.gov.cn/hdjlpt/detail?pid=3508473&via=pc)
- [广州市城乡规划技术规定，2019年第168号令第三次修订](https://ghzyj.gz.gov.cn/sjb/zw/zcfg/content/post_9466527.html)
- [广州市国土空间规划条例](https://ghzyj.gz.gov.cn/zwgk/newzcfg/xlcj/content/post_10552818.html)（2025-12-01 起施行）
- [广州市规划和自然资源局，程序和技术规定立法起草进展](https://ghzyj.gz.gov.cn/sjb/zw/gzdt/content/post_10787160.html)
- [成都市人民政府2024年6月15日批复，成府函〔2024〕41号（西南政法大学馆藏副本，第2页）](https://cszl.swupl.edu.cn/docs/2025-04/5b368e84ea994f05adad2c3b83465362.pdf#page=2)
- [成都市规划和自然资源局《技术规定（2024）》用地和建筑分册，第5.0.5条（西南政法大学馆藏副本）](https://cszl.swupl.edu.cn/docs/2025-04/5b368e84ea994f05adad2c3b83465362.pdf)
- [成都市规划和自然资源局2025年10月9日印发通知，成自然资规〔2025〕8号（转载）](https://zc.qianzhan.com/policy/5101/f06f0827b8d695ecf736a1d8093d220b)
- [成都市规划和自然资源局《〈技术规定（2024）〉的补充规定》及印发通知（全文转载）](https://www.gc5.com/jzgc/tmdt/10460150.html)（2025-10-10 起施行）
- [成都市规划和自然资源局官网附件《名词解释及图示》](https://mpnr.chengdu.gov.cn//ghhzrzyj/sjwj/2025-10/09/0c27a96b28c64012b786d5c9d4450d54/files/2d4ad840970b40ed8e4a9da42c38c75d.pdf)
- [成都市温江区规划公示，项目依据载明2024年技术规定及补充规定](https://www.wenjiang.gov.cn/wjqrmzf/c177633/2026-03/23/52117b77ead54010a887623059859be0/files/c2eeff32e31a4d83a7e4bb94b2fdb2da.pdf)
- [杭州市政府公报，杭规划资源发〔2026〕4号及技术规定正文](https://zfgb.hangzhou.gov.cn/upload/default/bigfile/2026/03/17/20260317_04a799c9f902eb3925c75d43756e0b65.pdf)（2026-04-01 起施行）

## 住宅项目规范及废止条文

GB 55038-2025 自2025年5月1日起施行，全部条文强制执行。其发布公告列明一项整部废止及八项标准的条文废止。

<!-- mermaid:id=residential-repeals -->
```mermaid
flowchart LR
  accTitle: 住宅项目规范及废止条文
  accDescr: 住宅项目规范的废止清单，以及住宅隔声、日照和直接采光的适用关系。
  gb55038["GB 55038-2025 住宅项目规范"]
  gb50368["GB 50368-2005 住宅建筑规范"]
  gb50096["GB 50096-2011 住宅设计规范"]
  gb50327["GB 50327-2001 住宅装饰装修工程施工规范"]
  gb50631["GB 50631-2010 住宅信报箱工程技术规范"]
  jgj242["JGJ 242-2011 住宅建筑电气设计规范"]
  jgj367["JGJ 367-2015 住宅室内装饰装修设计规范"]
  jgj286["JGJ 286-2013 城市居住区热环境设计标准"]
  gb50033["GB 50033-2013 建筑采光设计标准"]
  gb50118["GB 50118-2010 民用建筑隔声设计规范"]
  gb55016["GB 55016-2021 建筑环境通用规范"]
  gb50180["GB 50180-2018 城市居住区规划设计标准"]
  citySun["当地适用的日照规定"]
  sun["住宅日照评估"]
  daylight["住宅直接采光"]
  sound["住宅声环境"]
  gb55038 ==>|整部废止 · 自2025年5月1日| gb50368
  gb55038 ==>|条文废止 · 公告第2项| gb50096
  gb55038 ==>|条文废止 · 公告第4项| gb50327
  gb55038 ==>|条文废止 · 公告第5项| gb50631
  gb55038 ==>|条文废止 · 公告第6项| jgj242
  gb55038 ==>|条文废止 · 公告第7项| jgj367
  gb55038 ==>|条文废止 · 公告第8项| jgj286
  gb55038 ==>|条文废止 · 第4.0.1条| gb50033
  gb55038 ==>|条文废止 · 第4.2.1、4.2.2、4.2.5条| gb50118
  gb55038 -->|法定关系 · 第6.2.1条| sun
  gb55038 -->|法定关系 · 第6.2.2条| daylight
  gb55038 -->|法定关系 · 第6.1节| sound
  gb55016 ---|配套适用 · 采光，核对适用条文| gb50033
  gb55016 ---|配套适用 · 声环境，核对适用条文| gb50118
  gb50180 ---|配套适用 · 居住区日照规定| sun
  citySun ---|配套适用 · 当地日照口径| sun
%% portable-canonical-v2:eyJhY2Nlc3NpYmlsaXR5Ijoi5L2P5a6F6aG555uu6KeE6IyD55qE5bqf5q2i5riF5Y2V77yM5Lul5Y-K5L2P5a6F6ZqU5aOw44CB5pel54Wn5ZKM55u05o6l6YeH5YWJ55qE6YCC55So5YWz57O744CCIiwiZGF0YSI6eyJkaXJlY3Rpb24iOiJMUiIsImVkZ2VzIjpbeyJhcnJvdyI6Ij09PiIsImZyb20iOiJnYjU1MDM4IiwibGFiZWwiOiLmlbTpg6jlup_mraIgwrcg6IeqMjAyNeW5tDXmnIgx5pelIiwidG8iOiJnYjUwMzY4In0seyJhcnJvdyI6Ij09PiIsImZyb20iOiJnYjU1MDM4IiwibGFiZWwiOiLmnaHmloflup_mraIgwrcg5YWs5ZGK56ysMumhuSIsInRvIjoiZ2I1MDA5NiJ9LHsiYXJyb3ciOiI9PT4iLCJmcm9tIjoiZ2I1NTAzOCIsImxhYmVsIjoi5p2h5paH5bqf5q2iIMK3IOWFrOWRiuesrDTpobkiLCJ0byI6ImdiNTAzMjcifSx7ImFycm93IjoiPT0-IiwiZnJvbSI6ImdiNTUwMzgiLCJsYWJlbCI6IuadoeaWh-W6n-atoiDCtyDlhazlkYrnrKw16aG5IiwidG8iOiJnYjUwNjMxIn0seyJhcnJvdyI6Ij09PiIsImZyb20iOiJnYjU1MDM4IiwibGFiZWwiOiLmnaHmloflup_mraIgwrcg5YWs5ZGK56ysNumhuSIsInRvIjoiamdqMjQyIn0seyJhcnJvdyI6Ij09PiIsImZyb20iOiJnYjU1MDM4IiwibGFiZWwiOiLmnaHmloflup_mraIgwrcg5YWs5ZGK56ysN-mhuSIsInRvIjoiamdqMzY3In0seyJhcnJvdyI6Ij09PiIsImZyb20iOiJnYjU1MDM4IiwibGFiZWwiOiLmnaHmloflup_mraIgwrcg5YWs5ZGK56ysOOmhuSIsInRvIjoiamdqMjg2In0seyJhcnJvdyI6Ij09PiIsImZyb20iOiJnYjU1MDM4IiwibGFiZWwiOiLmnaHmloflup_mraIgwrcg56ysNC4wLjHmnaEiLCJ0byI6ImdiNTAwMzMifSx7ImFycm93IjoiPT0-IiwiZnJvbSI6ImdiNTUwMzgiLCJsYWJlbCI6IuadoeaWh-W6n-atoiDCtyDnrKw0LjIuMeOAgTQuMi4y44CBNC4yLjXmnaEiLCJ0byI6ImdiNTAxMTgifSx7ImFycm93IjoiLS0-IiwiZnJvbSI6ImdiNTUwMzgiLCJsYWJlbCI6IuazleWumuWFs-ezuyDCtyDnrKw2LjIuMeadoSIsInRvIjoic3VuIn0seyJhcnJvdyI6Ii0tPiIsImZyb20iOiJnYjU1MDM4IiwibGFiZWwiOiLms5XlrprlhbPns7sgwrcg56ysNi4yLjLmnaEiLCJ0byI6ImRheWxpZ2h0In0seyJhcnJvdyI6Ii0tPiIsImZyb20iOiJnYjU1MDM4IiwibGFiZWwiOiLms5XlrprlhbPns7sgwrcg56ysNi4x6IqCIiwidG8iOiJzb3VuZCJ9LHsiYXJyb3ciOiItLS0iLCJmcm9tIjoiZ2I1NTAxNiIsImxhYmVsIjoi6YWN5aWX6YCC55SoIMK3IOmHh-WFie-8jOaguOWvuemAgueUqOadoeaWhyIsInRvIjoiZ2I1MDAzMyJ9LHsiYXJyb3ciOiItLS0iLCJmcm9tIjoiZ2I1NTAxNiIsImxhYmVsIjoi6YWN5aWX6YCC55SoIMK3IOWjsOeOr-Wig--8jOaguOWvuemAgueUqOadoeaWhyIsInRvIjoiZ2I1MDExOCJ9LHsiYXJyb3ciOiItLS0iLCJmcm9tIjoiZ2I1MDE4MCIsImxhYmVsIjoi6YWN5aWX6YCC55SoIMK3IOWxheS9j-WMuuaXpeeFp-inhOWumiIsInRvIjoic3VuIn0seyJhcnJvdyI6Ii0tLSIsImZyb20iOiJjaXR5U3VuIiwibGFiZWwiOiLphY3lpZfpgILnlKggwrcg5b2T5Zyw5pel54Wn5Y-j5b6EIiwidG8iOiJzdW4ifV0sIm5vZGVzIjpbeyJpZCI6ImdiNTUwMzgiLCJsYWJlbCI6IkdCIDU1MDM4LTIwMjUg5L2P5a6F6aG555uu6KeE6IyDIn0seyJpZCI6ImdiNTAzNjgiLCJsYWJlbCI6IkdCIDUwMzY4LTIwMDUg5L2P5a6F5bu6562R6KeE6IyDIn0seyJpZCI6ImdiNTAwOTYiLCJsYWJlbCI6IkdCIDUwMDk2LTIwMTEg5L2P5a6F6K6-6K6h6KeE6IyDIn0seyJpZCI6ImdiNTAzMjciLCJsYWJlbCI6IkdCIDUwMzI3LTIwMDEg5L2P5a6F6KOF6aWw6KOF5L-u5bel56iL5pa95bel6KeE6IyDIn0seyJpZCI6ImdiNTA2MzEiLCJsYWJlbCI6IkdCIDUwNjMxLTIwMTAg5L2P5a6F5L-h5oql566x5bel56iL5oqA5pyv6KeE6IyDIn0seyJpZCI6ImpnajI0MiIsImxhYmVsIjoiSkdKIDI0Mi0yMDExIOS9j-WuheW7uuetkeeUteawlOiuvuiuoeinhOiMgyJ9LHsiaWQiOiJqZ2ozNjciLCJsYWJlbCI6IkpHSiAzNjctMjAxNSDkvY_lroXlrqTlhoXoo4XppbDoo4Xkv67orr7orqHop4TojIMifSx7ImlkIjoiamdqMjg2IiwibGFiZWwiOiJKR0ogMjg2LTIwMTMg5Z-O5biC5bGF5L2P5Yy654Ot546v5aKD6K6-6K6h5qCH5YeGIn0seyJpZCI6ImdiNTAwMzMiLCJsYWJlbCI6IkdCIDUwMDMzLTIwMTMg5bu6562R6YeH5YWJ6K6-6K6h5qCH5YeGIn0seyJpZCI6ImdiNTAxMTgiLCJsYWJlbCI6IkdCIDUwMTE4LTIwMTAg5rCR55So5bu6562R6ZqU5aOw6K6-6K6h6KeE6IyDIn0seyJpZCI6ImdiNTUwMTYiLCJsYWJlbCI6IkdCIDU1MDE2LTIwMjEg5bu6562R546v5aKD6YCa55So6KeE6IyDIn0seyJpZCI6ImdiNTAxODAiLCJsYWJlbCI6IkdCIDUwMTgwLTIwMTgg5Z-O5biC5bGF5L2P5Yy66KeE5YiS6K6-6K6h5qCH5YeGIn0seyJpZCI6ImNpdHlTdW4iLCJsYWJlbCI6IuW9k-WcsOmAgueUqOeahOaXpeeFp-inhOWumiJ9LHsiaWQiOiJzdW4iLCJsYWJlbCI6IuS9j-WuheaXpeeFp-ivhOS8sCJ9LHsiaWQiOiJkYXlsaWdodCIsImxhYmVsIjoi5L2P5a6F55u05o6l6YeH5YWJIn0seyJpZCI6InNvdW5kIiwibGFiZWwiOiLkvY_lroXlo7Dnjq_looMifV19LCJkZXNjcmlwdGlvbiI6IkdCIDU1MDM4LTIwMjUg6IeqMjAyNeW5tDXmnIgx5pel6LW35pa96KGM77yM5YWo6YOo5p2h5paH5by65Yi25omn6KGM44CC5YW25Y-R5biD5YWs5ZGK5YiX5piO5LiA6aG55pW06YOo5bqf5q2i5Y-K5YWr6aG55qCH5YeG55qE5p2h5paH5bqf5q2i44CCIiwiaWQiOiJyZXNpZGVudGlhbC1yZXBlYWxzIiwia2luZCI6ImZsb3djaGFydCIsInNvdXJjZVNoYTI1NiI6ImMxNTI3MjU3MmFkMDNkYzM3OTg1NjMwNjk2N2M2NzI5YzJiZmE0NTgwNGYwOWY5YTQ3ZmM0ZDJhYzAzYmIxMDEiLCJzdHlsZXMiOltdLCJ0aXRsZSI6IuS9j-WuhemhueebruinhOiMg-WPiuW6n-atouadoeaWhyIsInZlcnNpb24iOjF9
```

既有审批项目应按所在地过渡规定和项目审批时间确定适用版本。

- [住建部《住宅项目规范》GB 55038-2025 公告及废止清单](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2025/art_66adac27fa2144bb86f98fe4c297efd6.html)（2025-05-01 起施行）
- [北京市规划和自然资源标准化中心，GB 55038-2025 条文摘录，第6.1–6.2节](https://ghzrzyw.beijing.gov.cn/biaozhunguanli/bzzl/202506/P020250609570099619169.pdf)
- [住建部《建筑环境通用规范》GB 55016-2021 公告](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2021/art_17339_762459.html)（2022-04-01 起施行）
- [住建部《城市居住区规划设计标准》GB 50180-2018 公告](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2018/art_17339_238590.html)（2018-12-01 起施行）
- [杭州市政府公报，杭规划资源发〔2026〕4号及技术规定正文](https://zfgb.hangzhou.gov.cn/upload/default/bigfile/2026/03/17/20260317_04a799c9f902eb3925c75d43756e0b65.pdf)（2026-04-01 起施行）

## 建筑防火、消防设施与材料分级

建筑防火与消防设施分别以适用的强制性通用规范为底线。引用原有详细标准时，逐条核对相应公告的废止清单和冲突条款。

<!-- mermaid:id=fire-floor -->
```mermaid
flowchart LR
  accTitle: 建筑防火、消防设施与材料分级
  accDescr: 建筑防火和消防设施的条文废止关系，以及幕墙防火、产品技术要求和材料燃烧分级。
  gb55037["GB 55037-2022 建筑防火通用规范"]
  gb50016["GB 50016-2014（2018年版）"]
  gb55036["GB 55036-2022 消防设施通用规范"]
  gb50084["GB 50084-2017 自动喷水灭火系统设计规范"]
  facade["幕墙防火与外保温要求"]
  classify["材料及制品燃烧性能分级"]
  gb8624old["GB 8624-2012（复核日现行）"]
  gb8624new["GB 8624-2025"]
  gbt21086["GB/T 21086-2007 建筑幕墙"]
  product["建筑幕墙产品技术要求"]
  gb55037 ==>|条文废止 · 公告所列条款| gb50016
  gb55036 ==>|条文废止 · 公告所列条款| gb50084
  gb55037 -->|法定关系 · 第6.2、6.6节| facade
  facade ---|配套适用 · 外保温等按适用条款核对| classify
  gb8624old -.->|适用范围 · 材料与制品分级| classify
  gb8624new -->|修订或更新 · 2027年1月1日换版| gb8624old
  gbt21086 -.->|适用范围 · 产品性能及试验| product
%% portable-canonical-v2:eyJhY2Nlc3NpYmlsaXR5Ijoi5bu6562R6Ziy54Gr5ZKM5raI6Ziy6K6-5pa955qE5p2h5paH5bqf5q2i5YWz57O777yM5Lul5Y-K5bmV5aKZ6Ziy54Gr44CB5Lqn5ZOB5oqA5pyv6KaB5rGC5ZKM5p2Q5paZ54eD54On5YiG57qn44CCIiwiZGF0YSI6eyJkaXJlY3Rpb24iOiJMUiIsImVkZ2VzIjpbeyJhcnJvdyI6Ij09PiIsImZyb20iOiJnYjU1MDM3IiwibGFiZWwiOiLmnaHmloflup_mraIgwrcg5YWs5ZGK5omA5YiX5p2h5qy-IiwidG8iOiJnYjUwMDE2In0seyJhcnJvdyI6Ij09PiIsImZyb20iOiJnYjU1MDM2IiwibGFiZWwiOiLmnaHmloflup_mraIgwrcg5YWs5ZGK5omA5YiX5p2h5qy-IiwidG8iOiJnYjUwMDg0In0seyJhcnJvdyI6Ii0tPiIsImZyb20iOiJnYjU1MDM3IiwibGFiZWwiOiLms5XlrprlhbPns7sgwrcg56ysNi4y44CBNi426IqCIiwidG8iOiJmYWNhZGUifSx7ImFycm93IjoiLS0tIiwiZnJvbSI6ImZhY2FkZSIsImxhYmVsIjoi6YWN5aWX6YCC55SoIMK3IOWkluS_nea4qeetieaMiemAgueUqOadoeasvuaguOWvuSIsInRvIjoiY2xhc3NpZnkifSx7ImFycm93IjoiLS4tPiIsImZyb20iOiJnYjg2MjRvbGQiLCJsYWJlbCI6IumAgueUqOiMg-WbtCDCtyDmnZDmlpnkuI7liLblk4HliIbnuqciLCJ0byI6ImNsYXNzaWZ5In0seyJhcnJvdyI6Ii0tPiIsImZyb20iOiJnYjg2MjRuZXciLCJsYWJlbCI6IuS_ruiuouaIluabtOaWsCDCtyAyMDI35bm0MeaciDHml6XmjaLniYgiLCJ0byI6ImdiODYyNG9sZCJ9LHsiYXJyb3ciOiItLi0-IiwiZnJvbSI6ImdidDIxMDg2IiwibGFiZWwiOiLpgILnlKjojIPlm7Qgwrcg5Lqn5ZOB5oCn6IO95Y-K6K-V6aqMIiwidG8iOiJwcm9kdWN0In1dLCJub2RlcyI6W3siaWQiOiJnYjU1MDM3IiwibGFiZWwiOiJHQiA1NTAzNy0yMDIyIOW7uuetkemYsueBq-mAmueUqOinhOiMgyJ9LHsiaWQiOiJnYjUwMDE2IiwibGFiZWwiOiJHQiA1MDAxNi0yMDE077yIMjAxOOW5tOeJiO-8iSJ9LHsiaWQiOiJnYjU1MDM2IiwibGFiZWwiOiJHQiA1NTAzNi0yMDIyIOa2iOmYsuiuvuaWvemAmueUqOinhOiMgyJ9LHsiaWQiOiJnYjUwMDg0IiwibGFiZWwiOiJHQiA1MDA4NC0yMDE3IOiHquWKqOWWt-awtOeBreeBq-ezu-e7n-iuvuiuoeinhOiMgyJ9LHsiaWQiOiJmYWNhZGUiLCJsYWJlbCI6IuW5leWimemYsueBq-S4juWkluS_nea4qeimgeaxgiJ9LHsiaWQiOiJjbGFzc2lmeSIsImxhYmVsIjoi5p2Q5paZ5Y-K5Yi25ZOB54eD54On5oCn6IO95YiG57qnIn0seyJpZCI6ImdiODYyNG9sZCIsImxhYmVsIjoiR0IgODYyNC0yMDEy77yI5aSN5qC45pel546w6KGM77yJIn0seyJpZCI6ImdiODYyNG5ldyIsImxhYmVsIjoiR0IgODYyNC0yMDI1In0seyJpZCI6ImdidDIxMDg2IiwibGFiZWwiOiJHQi9UIDIxMDg2LTIwMDcg5bu6562R5bmV5aKZIn0seyJpZCI6InByb2R1Y3QiLCJsYWJlbCI6IuW7uuetkeW5leWimeS6p-WTgeaKgOacr-imgeaxgiJ9XX0sImRlc2NyaXB0aW9uIjoi5bu6562R6Ziy54Gr5LiO5raI6Ziy6K6-5pa95YiG5Yir5Lul6YCC55So55qE5by65Yi25oCn6YCa55So6KeE6IyD5Li65bqV57q_44CC5byV55So5Y6f5pyJ6K-m57uG5qCH5YeG5pe277yM6YCQ5p2h5qC45a-555u45bqU5YWs5ZGK55qE5bqf5q2i5riF5Y2V5ZKM5Yay56qB5p2h5qy-44CCIiwiaWQiOiJmaXJlLWZsb29yIiwia2luZCI6ImZsb3djaGFydCIsInNvdXJjZVNoYTI1NiI6IjZhMzRmMDdjOTY0Y2Q0NTliNGFkZGFlMDUxOWQ2NjA0YWFkZjIzOTczMGRkNWQwZGMxM2JkOWU0MzNjNDAzMDUiLCJzdHlsZXMiOltdLCJ0aXRsZSI6IuW7uuetkemYsueBq-OAgea2iOmYsuiuvuaWveS4juadkOaWmeWIhue6pyIsInZlcnNpb24iOjF9
```

复核日适用的分级版本为 GB 8624-2012。GB 8624-2025 自2027年1月1日起实施，跨期项目核对适用版本和过渡要求。

- [住建部《建筑防火通用规范》GB 55037-2022 公告及废止清单](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2024/art_17339_770016.html)（2023-06-01 起施行）
- [住建部2026年提案答复，同时列明 GB 55037 与 GB 50016（2018年版）](https://www.mohurd.gov.cn/gongkai/fdzdgknr/jyta/gkzhudongtian/art/2026/art_d0a15050731c4678b8435b3aafeab733.html)
- [住建部《消防设施通用规范》GB 55036-2022 公告及废止清单](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2024/art_17339_767704.html)（2023-03-01 起施行）
- [江苏消防发布的 GB 55037-2022 正文，第6.2、6.6节](https://js.119.gov.cn/group1/M00/01/D6/rBPe7Wi5YSWATAAkABU9IFBisPA109.pdf?attname=%E3%80%8A%E5%BB%BA%E7%AD%91%E9%98%B2%E7%81%AB%E9%80%9A%E7%94%A8%E8%A7%84%E8%8C%83%E3%80%8B%EF%BC%88GB55037-2022%EF%BC%89.pdf)
- [全国标准信息公共服务平台，GB 8624-2012《建筑材料及制品燃烧性能分级》](https://std.samr.gov.cn/gb/search/gbDetailed?id=71F772D7E840D3A7E05397BE0A0AB82A)
- [国家标准全文公开系统，GB 8624-2025 及实施日期](https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=9CC16FC7C4677D286BCBF5B6198DE65D)（2027-01-01 起施行）
- [国家标准全文公开系统，GB/T 21086-2007《建筑幕墙》](https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=4F1A9186C3C3D2E6009A432D0B6D19CF)

## 各专业通用规范与详细标准

先核对强制通用规范，再引用适用且相容的详细标准。标准编号、局部修订和废止条文以发布机关公告为依据。

<!-- mermaid:id=specialist-floors -->
```mermaid
flowchart LR
  accTitle: 各专业通用规范与详细标准
  accDescr: 结构、节能、给排水和电气通用规范与相应详细标准的适用关系。
  order744["国务院令第744号 建设工程抗震管理条例"]
  gb55002["GB 55002-2021 建筑与市政工程抗震通用规范"]
  gb50011["GB/T 50011-2010（2024年版）"]
  gb55003["GB 55003-2021 建筑与市政地基基础通用规范"]
  gb50007["GB 50007-2011 建筑地基基础设计规范"]
  gb55008["GB 55008-2021 混凝土结构通用规范"]
  gb50010["GB/T 50010-2010（2024年版）"]
  gb55015["GB 55015-2021 建筑节能与可再生能源利用通用规范"]
  jgj26["JGJ 26-2018 严寒和寒冷地区住宅节能"]
  jgj134["JGJ 134-2010 夏热冬冷地区住宅节能"]
  jgj75["JGJ 75-2012 夏热冬暖地区住宅节能"]
  gbt51350["GB/T 51350-2019 近零能耗建筑技术标准"]
  gb55020["GB 55020-2021 建筑给水排水与节水通用规范"]
  gb50015["GB 50015-2019 建筑给水排水设计标准"]
  gb55024["GB 55024-2022 建筑电气与智能化通用规范"]
  gb51348["GB 51348-2019 民用建筑电气设计标准"]
  order744 ---|配套适用 · 抗震管理与设计技术要求| gb55002
  gb55002 ==>|冲突时优先 · 详细标准已更名、改号| gb50011
  gb55003 ==>|冲突时优先 · 核对公告废止清单| gb50007
  gb55008 ==>|冲突时优先 · 详细标准已更名、改号| gb50010
  gb55015 ==>|冲突时优先 · 核对公告废止清单| jgj26
  gb55015 ==>|冲突时优先 · 核对公告废止清单| jgj134
  gb55015 ==>|冲突时优先 · 核对公告废止清单| jgj75
  gb55015 ---|配套适用 · 强制底线与近零能耗目标| gbt51350
  gb55020 ==>|冲突时优先 · 核对公告废止清单| gb50015
  gb55024 ==>|冲突时优先 · 核对公告废止清单| gb51348
%% portable-canonical-v2:eyJhY2Nlc3NpYmlsaXR5Ijoi57uT5p6E44CB6IqC6IO944CB57uZ5o6S5rC05ZKM55S15rCU6YCa55So6KeE6IyD5LiO55u45bqU6K-m57uG5qCH5YeG55qE6YCC55So5YWz57O744CCIiwiZGF0YSI6eyJkaXJlY3Rpb24iOiJMUiIsImVkZ2VzIjpbeyJhcnJvdyI6Ii0tLSIsImZyb20iOiJvcmRlcjc0NCIsImxhYmVsIjoi6YWN5aWX6YCC55SoIMK3IOaKl-mch-euoeeQhuS4juiuvuiuoeaKgOacr-imgeaxgiIsInRvIjoiZ2I1NTAwMiJ9LHsiYXJyb3ciOiI9PT4iLCJmcm9tIjoiZ2I1NTAwMiIsImxhYmVsIjoi5Yay56qB5pe25LyY5YWIIMK3IOivpue7huagh-WHhuW3suabtOWQjeOAgeaUueWPtyIsInRvIjoiZ2I1MDAxMSJ9LHsiYXJyb3ciOiI9PT4iLCJmcm9tIjoiZ2I1NTAwMyIsImxhYmVsIjoi5Yay56qB5pe25LyY5YWIIMK3IOaguOWvueWFrOWRiuW6n-atoua4heWNlSIsInRvIjoiZ2I1MDAwNyJ9LHsiYXJyb3ciOiI9PT4iLCJmcm9tIjoiZ2I1NTAwOCIsImxhYmVsIjoi5Yay56qB5pe25LyY5YWIIMK3IOivpue7huagh-WHhuW3suabtOWQjeOAgeaUueWPtyIsInRvIjoiZ2I1MDAxMCJ9LHsiYXJyb3ciOiI9PT4iLCJmcm9tIjoiZ2I1NTAxNSIsImxhYmVsIjoi5Yay56qB5pe25LyY5YWIIMK3IOaguOWvueWFrOWRiuW6n-atoua4heWNlSIsInRvIjoiamdqMjYifSx7ImFycm93IjoiPT0-IiwiZnJvbSI6ImdiNTUwMTUiLCJsYWJlbCI6IuWGsueqgeaXtuS8mOWFiCDCtyDmoLjlr7nlhazlkYrlup_mraLmuIXljZUiLCJ0byI6ImpnajEzNCJ9LHsiYXJyb3ciOiI9PT4iLCJmcm9tIjoiZ2I1NTAxNSIsImxhYmVsIjoi5Yay56qB5pe25LyY5YWIIMK3IOaguOWvueWFrOWRiuW6n-atoua4heWNlSIsInRvIjoiamdqNzUifSx7ImFycm93IjoiLS0tIiwiZnJvbSI6ImdiNTUwMTUiLCJsYWJlbCI6IumFjeWll-mAgueUqCDCtyDlvLrliLblupXnur_kuI7ov5Hpm7bog73ogJfnm67moIciLCJ0byI6ImdidDUxMzUwIn0seyJhcnJvdyI6Ij09PiIsImZyb20iOiJnYjU1MDIwIiwibGFiZWwiOiLlhrLnqoHml7bkvJjlhYggwrcg5qC45a-55YWs5ZGK5bqf5q2i5riF5Y2VIiwidG8iOiJnYjUwMDE1In0seyJhcnJvdyI6Ij09PiIsImZyb20iOiJnYjU1MDI0IiwibGFiZWwiOiLlhrLnqoHml7bkvJjlhYggwrcg5qC45a-55YWs5ZGK5bqf5q2i5riF5Y2VIiwidG8iOiJnYjUxMzQ4In1dLCJub2RlcyI6W3siaWQiOiJvcmRlcjc0NCIsImxhYmVsIjoi5Zu95Yqh6Zmi5Luk56ysNzQ05Y-3IOW7uuiuvuW3peeoi-aKl-mch-euoeeQhuadoeS-iyJ9LHsiaWQiOiJnYjU1MDAyIiwibGFiZWwiOiJHQiA1NTAwMi0yMDIxIOW7uuetkeS4juW4guaUv-W3peeoi-aKl-mch-mAmueUqOinhOiMgyJ9LHsiaWQiOiJnYjUwMDExIiwibGFiZWwiOiJHQi9UIDUwMDExLTIwMTDvvIgyMDI05bm054mI77yJIn0seyJpZCI6ImdiNTUwMDMiLCJsYWJlbCI6IkdCIDU1MDAzLTIwMjEg5bu6562R5LiO5biC5pS_5Zyw5Z-65Z-656GA6YCa55So6KeE6IyDIn0seyJpZCI6ImdiNTAwMDciLCJsYWJlbCI6IkdCIDUwMDA3LTIwMTEg5bu6562R5Zyw5Z-65Z-656GA6K6-6K6h6KeE6IyDIn0seyJpZCI6ImdiNTUwMDgiLCJsYWJlbCI6IkdCIDU1MDA4LTIwMjEg5re35Yed5Zyf57uT5p6E6YCa55So6KeE6IyDIn0seyJpZCI6ImdiNTAwMTAiLCJsYWJlbCI6IkdCL1QgNTAwMTAtMjAxMO-8iDIwMjTlubTniYjvvIkifSx7ImlkIjoiZ2I1NTAxNSIsImxhYmVsIjoiR0IgNTUwMTUtMjAyMSDlu7rnrZHoioLog73kuI7lj6_lho3nlJ_og73mupDliKnnlKjpgJrnlKjop4TojIMifSx7ImlkIjoiamdqMjYiLCJsYWJlbCI6IkpHSiAyNi0yMDE4IOS4peWvkuWSjOWvkuWGt-WcsOWMuuS9j-WuheiKguiDvSJ9LHsiaWQiOiJqZ2oxMzQiLCJsYWJlbCI6IkpHSiAxMzQtMjAxMCDlpI_ng63lhqzlhrflnLDljLrkvY_lroXoioLog70ifSx7ImlkIjoiamdqNzUiLCJsYWJlbCI6IkpHSiA3NS0yMDEyIOWkj-eDreWGrOaaluWcsOWMuuS9j-WuheiKguiDvSJ9LHsiaWQiOiJnYnQ1MTM1MCIsImxhYmVsIjoiR0IvVCA1MTM1MC0yMDE5IOi_kembtuiDveiAl-W7uuetkeaKgOacr-agh-WHhiJ9LHsiaWQiOiJnYjU1MDIwIiwibGFiZWwiOiJHQiA1NTAyMC0yMDIxIOW7uuetkee7meawtOaOkuawtOS4juiKguawtOmAmueUqOinhOiMgyJ9LHsiaWQiOiJnYjUwMDE1IiwibGFiZWwiOiJHQiA1MDAxNS0yMDE5IOW7uuetkee7meawtOaOkuawtOiuvuiuoeagh-WHhiJ9LHsiaWQiOiJnYjU1MDI0IiwibGFiZWwiOiJHQiA1NTAyNC0yMDIyIOW7uuetkeeUteawlOS4juaZuuiDveWMlumAmueUqOinhOiMgyJ9LHsiaWQiOiJnYjUxMzQ4IiwibGFiZWwiOiJHQiA1MTM0OC0yMDE5IOawkeeUqOW7uuetkeeUteawlOiuvuiuoeagh-WHhiJ9XX0sImRlc2NyaXB0aW9uIjoi5YWI5qC45a-55by65Yi26YCa55So6KeE6IyD77yM5YaN5byV55So6YCC55So5LiU55u45a6555qE6K-m57uG5qCH5YeG44CC5qCH5YeG57yW5Y-344CB5bGA6YOo5L-u6K6i5ZKM5bqf5q2i5p2h5paH5Lul5Y-R5biD5py65YWz5YWs5ZGK5Li65L6d5o2u44CCIiwiaWQiOiJzcGVjaWFsaXN0LWZsb29ycyIsImtpbmQiOiJmbG93Y2hhcnQiLCJzb3VyY2VTaGEyNTYiOiIzZTIxOWY4N2M2MWFjOWEzNmMxMjRkZDNkYjQwZGUwMTE3MTYxNmJmNTRmNDBmMWQ1YjBiZTE3Mjc1NmQ0ZWY4Iiwic3R5bGVzIjpbXSwidGl0bGUiOiLlkITkuJPkuJrpgJrnlKjop4TojIPkuI7or6bnu4bmoIflh4YiLCJ2ZXJzaW9uIjoxfQ
```

国务院令第744号规定建设工程抗震活动及其监督管理。技术标准用于核对适用的抗震设计要求。

- [国家行政法规库，《建设工程抗震管理条例》（国务院令第744号）](https://xzfg.moj.gov.cn/front/law/detail?LawID=682)（2021-09-01 起施行）
- [住建部 GB 55002-2021《建筑与市政工程抗震通用规范》公告与正文](https://www.cnass.cn/upload/gjgfenhui/file/20230116/1673863716317210.pdf)（2022-01-01 起施行）
- [住建部局部修订公告，更名为《建筑抗震设计标准》并改号 GB/T 50011-2010](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2024/art_17339_778179.html)（2024-08-01 起施行）
- [住建部 GB 55003-2021《建筑与市政地基基础通用规范》公告与废止附件](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2024/art_17339_761185.html)（2022-01-01 起施行）
- [住建部 GB 55008-2021《混凝土结构通用规范》公告，北京市政府转载](https://www.beijing.gov.cn/zhengce/zhengcefagui/qtwj/202204/t20220408_2669587.html)（2022-04-01 起施行）
- [住建部局部修订公告，更名为《混凝土结构设计标准》并改号 GB/T 50010-2010](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2024/art_17339_778180.html)（2024-08-01 起施行）
- [住建部 GB 55015-2021《建筑节能与可再生能源利用通用规范》公告与废止附件](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2024/art_17339_762460.html)（2022-04-01 起施行）
- [深圳市政府对 GB/T 51350-2019《近零能耗建筑技术标准》的说明](https://www.sz.gov.cn/ztfw/zzrd/wyw/ywzsk/content/post_12670365.html)
- [住建部 GB 55020-2021《建筑给水排水与节水通用规范》公告与废止附件](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2021/art_17339_762458.html)（2022-04-01 起施行）
- [住建部 GB 55024-2022《建筑电气与智能化通用规范》公告及废止清单](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2024/art_17339_765632.html)（2022-10-01 起施行）

## 土地、保护与工程交付文件

这些文件分别用于规划制度、土地出让、遗产保护、图纸深度、工程计价或总承包。确定单个地块的规划指标时，核对相应规划、保护要求、规划条件和许可文件。

<!-- mermaid:id=non-planning-instruments -->
```mermaid
flowchart LR
  accTitle: 土地、保护与工程交付文件
  accDescr: 土地和历史文化保护法规，以及设计文件、工程量清单计价与工程总承包文件的用途及更新关系。
  landLaw["土地管理法（2019年修正）"]
  territory["国土空间规划体系"]
  realEstate["城市房地产管理法（2019年修正）"]
  grant["地块出让方案与条件"]
  historic["历史文化名城名镇名村保护条例（2017年修订）"]
  protection["保护规划中的开发强度及建设控制"]
  depth2016["建质函〔2016〕247号 设计文件编制深度"]
  depth2008["2008年版设计深度规定"]
  gbt50500["GB/T 50500-2024 工程量清单计价"]
  gb50500old["GB 50500-2013 工程量清单计价"]
  epc["建市规〔2019〕12号 工程总承包管理办法"]
  gf2020["GF-2020-0216 工程总承包合同示范文本"]
  gf2017["GF-2017-0201 建设工程施工合同示范文本"]
  landLaw -->|法定关系 · 第18条确立规划体系| territory
  realEstate -->|法定关系 · 第12条规定拟订及批准程序| grant
  historic -->|法定关系 · 第13、14条规定编制及内容| protection
  depth2016 ==>|整部废止 · 自2017年1月1日| depth2008
  gbt50500 ==>|整部废止 · 自2025年9月1日| gb50500old
  epc ---|配套适用 · 管理要求与工程总承包合同| gf2020
  gf2020 -.->|适用范围 · 按承发包范围选择示范文本| gf2017
%% portable-canonical-v2:eyJhY2Nlc3NpYmlsaXR5Ijoi5Zyf5Zyw5ZKM5Y6G5Y-y5paH5YyW5L-d5oqk5rOV6KeE77yM5Lul5Y-K6K6-6K6h5paH5Lu244CB5bel56iL6YeP5riF5Y2V6K6h5Lu35LiO5bel56iL5oC75om_5YyF5paH5Lu255qE55So6YCU5Y-K5pu05paw5YWz57O744CCIiwiZGF0YSI6eyJkaXJlY3Rpb24iOiJMUiIsImVkZ2VzIjpbeyJhcnJvdyI6Ii0tPiIsImZyb20iOiJsYW5kTGF3IiwibGFiZWwiOiLms5XlrprlhbPns7sgwrcg56ysMTjmnaHnoa7nq4vop4TliJLkvZPns7siLCJ0byI6InRlcnJpdG9yeSJ9LHsiYXJyb3ciOiItLT4iLCJmcm9tIjoicmVhbEVzdGF0ZSIsImxhYmVsIjoi5rOV5a6a5YWz57O7IMK3IOesrDEy5p2h6KeE5a6a5ouf6K6i5Y-K5om55YeG56iL5bqPIiwidG8iOiJncmFudCJ9LHsiYXJyb3ciOiItLT4iLCJmcm9tIjoiaGlzdG9yaWMiLCJsYWJlbCI6IuazleWumuWFs-ezuyDCtyDnrKwxM-OAgTE05p2h6KeE5a6a57yW5Yi25Y-K5YaF5a65IiwidG8iOiJwcm90ZWN0aW9uIn0seyJhcnJvdyI6Ij09PiIsImZyb20iOiJkZXB0aDIwMTYiLCJsYWJlbCI6IuaVtOmDqOW6n-atoiDCtyDoh6oyMDE35bm0MeaciDHml6UiLCJ0byI6ImRlcHRoMjAwOCJ9LHsiYXJyb3ciOiI9PT4iLCJmcm9tIjoiZ2J0NTA1MDAiLCJsYWJlbCI6IuaVtOmDqOW6n-atoiDCtyDoh6oyMDI15bm0OeaciDHml6UiLCJ0byI6ImdiNTA1MDBvbGQifSx7ImFycm93IjoiLS0tIiwiZnJvbSI6ImVwYyIsImxhYmVsIjoi6YWN5aWX6YCC55SoIMK3IOeuoeeQhuimgeaxguS4juW3peeoi-aAu-aJv-WMheWQiOWQjCIsInRvIjoiZ2YyMDIwIn0seyJhcnJvdyI6Ii0uLT4iLCJmcm9tIjoiZ2YyMDIwIiwibGFiZWwiOiLpgILnlKjojIPlm7Qgwrcg5oyJ5om_5Y-R5YyF6IyD5Zu06YCJ5oup56S66IyD5paH5pysIiwidG8iOiJnZjIwMTcifV0sIm5vZGVzIjpbeyJpZCI6ImxhbmRMYXciLCJsYWJlbCI6IuWcn-WcsOeuoeeQhuazle-8iDIwMTnlubTkv67mraPvvIkifSx7ImlkIjoidGVycml0b3J5IiwibGFiZWwiOiLlm73lnJ_nqbrpl7Top4TliJLkvZPns7sifSx7ImlkIjoicmVhbEVzdGF0ZSIsImxhYmVsIjoi5Z-O5biC5oi_5Zyw5Lqn566h55CG5rOV77yIMjAxOeW5tOS_ruato--8iSJ9LHsiaWQiOiJncmFudCIsImxhYmVsIjoi5Zyw5Z2X5Ye66K6p5pa55qGI5LiO5p2h5Lu2In0seyJpZCI6Imhpc3RvcmljIiwibGFiZWwiOiLljoblj7LmlofljJblkI3ln47lkI3plYflkI3mnZHkv53miqTmnaHkvovvvIgyMDE35bm05L-u6K6i77yJIn0seyJpZCI6InByb3RlY3Rpb24iLCJsYWJlbCI6IuS_neaKpOinhOWIkuS4reeahOW8gOWPkeW8uuW6puWPiuW7uuiuvuaOp-WItiJ9LHsiaWQiOiJkZXB0aDIwMTYiLCJsYWJlbCI6IuW7uui0qOWHveOAlDIwMTbjgJUyNDflj7cg6K6-6K6h5paH5Lu257yW5Yi25rex5bqmIn0seyJpZCI6ImRlcHRoMjAwOCIsImxhYmVsIjoiMjAwOOW5tOeJiOiuvuiuoea3seW6puinhOWumiJ9LHsiaWQiOiJnYnQ1MDUwMCIsImxhYmVsIjoiR0IvVCA1MDUwMC0yMDI0IOW3peeoi-mHj-a4heWNleiuoeS7tyJ9LHsiaWQiOiJnYjUwNTAwb2xkIiwibGFiZWwiOiJHQiA1MDUwMC0yMDEzIOW3peeoi-mHj-a4heWNleiuoeS7tyJ9LHsiaWQiOiJlcGMiLCJsYWJlbCI6IuW7uuW4guinhOOAlDIwMTnjgJUxMuWPtyDlt6XnqIvmgLvmib_ljIXnrqHnkIblip7ms5UifSx7ImlkIjoiZ2YyMDIwIiwibGFiZWwiOiJHRi0yMDIwLTAyMTYg5bel56iL5oC75om_5YyF5ZCI5ZCM56S66IyD5paH5pysIn0seyJpZCI6ImdmMjAxNyIsImxhYmVsIjoiR0YtMjAxNy0wMjAxIOW7uuiuvuW3peeoi-aWveW3peWQiOWQjOekuuiMg-aWh-acrCJ9XX0sImRlc2NyaXB0aW9uIjoi6L-Z5Lqb5paH5Lu25YiG5Yir55So5LqO6KeE5YiS5Yi25bqm44CB5Zyf5Zyw5Ye66K6p44CB6YGX5Lqn5L-d5oqk44CB5Zu-57q45rex5bqm44CB5bel56iL6K6h5Lu35oiW5oC75om_5YyF44CC56Gu5a6a5Y2V5Liq5Zyw5Z2X55qE6KeE5YiS5oyH5qCH5pe277yM5qC45a-555u45bqU6KeE5YiS44CB5L-d5oqk6KaB5rGC44CB6KeE5YiS5p2h5Lu25ZKM6K645Y-v5paH5Lu244CCIiwiaWQiOiJub24tcGxhbm5pbmctaW5zdHJ1bWVudHMiLCJraW5kIjoiZmxvd2NoYXJ0Iiwic291cmNlU2hhMjU2IjoiNWZkM2JiZjMxYjNhMmQxMTEwYzdmYjQ2NzFkMzRmZDQ4MWVlNGY2ODNiOTcwYWU3ZjhmMmQ0NDkwYTFmOGNkNCIsInN0eWxlcyI6W10sInRpdGxlIjoi5Zyf5Zyw44CB5L-d5oqk5LiO5bel56iL5Lqk5LuY5paH5Lu2IiwidmVyc2lvbiI6MX0
```

- [全国人大常委会公报，《中华人民共和国土地管理法》2019年修正，第18条](https://wb.flk.npc.gov.cn/flfg/PDF/2476cfe9607a43e4bab90d1b10624dbc.pdf)（2020-01-01 起施行）
- [《中华人民共和国城市房地产管理法》2019年修正，第12条](https://lawdb.cncourt.org/show.php?fid=152120)（2020-01-01 起施行）
- [国家行政法规库，《历史文化名城名镇名村保护条例》2017年修订文本，第13–14条](https://xzfg.moj.gov.cn/front/law/detail?LawID=212&Query=)
- [住建部《建筑工程设计文件编制深度规定（2016版）》，建质函〔2016〕247号](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2016/art_17339_229701.html)（2017-01-01 起施行）
- [湖北省住建厅转发通知，确认2008年版废止](https://zjt.hubei.gov.cn/zfxxgk/zc/qtzdgkwj/202011/t20201103_2996965.shtml)
- [住建部 GB/T 50500-2024《建设工程工程量清单计价标准》公告，邯郸市住建局转载](https://zjj.hd.gov.cn/html/tongzhigonggao/7673.html)（2025-09-01 起施行）
- [住建部、国家发展改革委，工程总承包管理办法（建市规〔2019〕12号）](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2019/art_17339_243363.html)（2020-03-01 起施行）
- [住建部、市场监管总局，工程总承包合同示范文本（GF-2020-0216）](https://www.mohurd.gov.cn/gongkai/zc/wjk/art/2020/art_17339_248376.html)（2021-01-01 起施行）
- [国家市场监督管理总局合同示范文本库，建设工程施工合同 GF-2017-0201](https://htsfwb.samr.gov.cn/View?id=c0fa2c9d-bc5a-4a76-88f2-2813afc31bf8)
