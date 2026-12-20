/* 阶段4扩充：32 条《聚宝仙盆》风味动态奇遇与抉择事件（藏丹装穷/地摊捡漏/师兄关照/黑吃黑/地府神话） */
window.BMYL = window.BMYL || {};
(function () {
  const EXTRA = [
    { id: "EV-EX-01", tier: "small", realm: "人界", title: "杂役打听丹药", text: "邻屋杂役凑过来套近乎：“听说执事赏了你一枚丹？”", options: [
      { text: "哭穷说被抢光了", tag: "财露-6｜稳妥", eff: { exposureAdd: -6, dao: { 容: 0.1 } } },
      { text: "大方分一粒灵谷", tag: "功德+1｜灵谷-1", eff: { items: { "CAO-003": -1 }, merit: 1, exposureAdd: -3 } }
    ]},
    { id: "EV-EX-02", tier: "small", realm: "人界", title: "丹房废炉渣", text: "丹炉殿倒炉灰时，你在灰堆最深处摸到一粒微温的焦黑药丸。", options: [
      { text: "偷偷收进储物袋炉解", tag: "道源+6｜药渣灰+2", eff: { ess: 6, items: { "HUI-01": 2 } } },
      { text: "上交管事换好感", tag: "灵石+4｜财露-4", eff: { stones: 4, exposureAdd: -4 } }
    ]},
    { id: "EV-EX-03", tier: "opportunity", realm: "人界", title: "雨夜挑水遇师兄", text: "外门憨厚师兄看你浑身湿透，顺手塞给你半包陈旧灵米与旧布鞋。", options: [
      { text: "铭记恩情收下", tag: "灵谷+3｜气血+20%｜功德+1", eff: { items: { "CAO-003": 3 }, hpPct: 0.2, merit: 1 } },
      { text: "回赠一撮太清炉灰", tag: "炉灰-1｜悟性+1｜灵石+5", eff: { items: { "HUI-01": -1 }, insight: 1, stones: 5 } }
    ]},
    { id: "EV-EX-04", tier: "opportunity", realm: "人界", title: "山脚破旧地摊", text: "一个邋遢老汉蹲在路边卖生锈药铲与两株发黄野草，标价仅 3 灵石。", options: [
      { text: "果断捡漏买下", tag: "灵石-3｜道源+10｜炉壁灰+1", eff: { stones: -3, ess: 10, items: { "HUI-02": 1 } } },
      { text: "砍价 1 灵石再走", tag: "灵石-1｜青芜草+2", eff: { stones: -1, items: { "CAO-001": 2 } } }
    ]},
    { id: "EV-EX-05", tier: "friction", realm: "人界", title: "坊市眼线尾随", text: "刚卖完几株灵草走出巷口，便察觉一道贪婪神识在背后打转。", options: [
      { text: "钻入暗巷悄然躲入炉中界", tag: "财露-10｜炉壁-2", eff: { exposureAdd: -10, wallAdd: -2 } },
      { text: "佯装进赌坊甩脱", tag: "灵石-3｜财露-6", eff: { stones: -3, exposureAdd: -6 } }
    ]},
    { id: "EV-EX-06", tier: "small", realm: "人界", title: "土地公庙残香", text: "后山破败土地庙香火断绝，老石像裂了一道缝。", options: [
      { text: "添一炷香扫净供台", tag: "功德+2｜青芜草+2｜心魔-6", eff: { merit: 2, items: { "CAO-001": 2 }, demon: -6 } },
      { text: "默默绕行省时辰", tag: "修为+25", eff: { exp: 25 } }
    ]},
    { id: "EV-EX-07", tier: "opportunity", realm: "人界", title: "老药翁夜访", text: "瘸腿老药翁提着灯笼在后山教你辨认三株极易混淆的毒草与灵草。", options: [
      { text: "执礼求教", tag: "神魂+3｜悟性+1｜修为+45", eff: { body: { 神魂: 3 }, insight: 1, exp: 45 } },
      { text: "赠他一枚回春丹", tag: "回春丹-1｜功德+3｜百年内丹+1", eff: { items: { "DAN-001": -1, "CORE-100": 1 }, merit: 3 } }
    ]},
    { id: "EV-EX-08", tier: "risk", realm: "人界", title: "丹霞谷查账", text: "天序院与丹霞谷联查散修私卖极品丹药之风。", options: [
      { text: "低调闭关装穷", tag: "财露-15｜修为+40", eff: { exposureAdd: -15, exp: 40 } },
      { text: "塞灵石打点执事", tag: "灵石-12｜财露-12", eff: { stones: -12, exposureAdd: -12 } }
    ]},
    { id: "EV-EX-09", tier: "small", realm: "人界", title: "同门切磋赌约", text: "两名外门弟子吹嘘自己符箓威力，邀你压灵石看热闹。", options: [
      { text: "小赌一把助兴", tag: "灵石+10｜道心·问+0.1", eff: { stones: 10, dao: { 问: 0.1 } } },
      { text: "不沾赌局回炉温火", tag: "炉壁+6｜炉壁灰+1", eff: { wallAdd: 6, items: { "HUI-02": 1 } } }
    ]},
    { id: "EV-EX-10", tier: "opportunity", realm: "人界", title: "雨夜妖兽遗崽", text: "荒坡草丛里卧着一只刚断奶的小火雀，羽翼挂着霜露。", options: [
      { text: "喂以灵谷细心放生", tag: "灵谷-1｜功德+3｜兽骨灰+1", eff: { items: { "CAO-003": -1, "HUI-04": 1 }, merit: 3 } },
      { text: "取其蜕羽炼符", tag: "道源+12｜引火符+2", eff: { ess: 12, items: { "FU-001": 2 } } }
    ]},
    { id: "EV-EX-11", tier: "small", realm: "人界", title: "城隍夜巡传信", text: "夜半城隍阴风拂过，竟留下一枚提醒“东郊有劫修设伏”的木牌。", options: [
      { text: "谢过神明避开东郊", tag: "财露-10｜修为+55", eff: { exposureAdd: -10, exp: 55 } },
      { text: "反设埋伏端其老巢", tag: "灵石+22｜业力+0.5", eff: { stones: 22, debt: 0.5 } }
    ]},
    { id: "EV-EX-12", tier: "opportunity", realm: "人界", title: "茶楼说书人", text: "说书人又在吹“太上老君八卦炉炼七七四十九日”，老君残魂气得直哼哼。", options: [
      { text: "打赏听完笑话", tag: "灵石-2｜心魔-12｜悟性+1", eff: { stones: -2, demon: -12, insight: 1 } },
      { text: "悄悄纠正一处火候误传", tag: "声望+6｜神魂+2", eff: { body: { 神魂: 2 }, exp: 60 } }
    ]},
    { id: "EV-EX-13", tier: "small", realm: "灵界", title: "码头老船工赊米", text: "灵界潮滩一位老散修穷得买不起避蚀丸，请求赊几株青芜草。", options: [
      { text: "免费相赠留结善缘", tag: "青芜草-1｜功德+4｜道源+20", eff: { items: { "CAO-001": -1 }, merit: 4, ess: 20 } },
      { text: "以灵铁残渣抵账", tag: "粗灵铁+3｜矿渣灰+1", eff: { items: { "CAI-001": 3, "HUI-03": 1 } } }
    ]},
    { id: "EV-EX-14", tier: "opportunity", realm: "灵界", title: "废丹山拾宝", text: "玄溟灵都倾倒的万年废丹堆隐隐散发灵韵。", options: [
      { text: "夜里潜入炉解", tag: "道源+65｜净蚀灰+1｜浊气+2", eff: { ess: 65, items: { "HUI-05": 1 }, turbidity: 2 } },
      { text: "扫走表层无毒丹渣", tag: "药渣灰+3｜灵石+30", eff: { items: { "HUI-01": 3 }, stones: 30 } }
    ]},
    { id: "EV-EX-15", tier: "friction", realm: "灵界", title: "伪天庭查税", text: "巡界小吏嚣张索要“灵脉纯度税”。", options: [
      { text: "亮出杂脉废籍装穷混过", tag: "财露-12｜道心·容+0.2", eff: { exposureAdd: -12, dao: { 容: 0.2 } } },
      { text: "缴小钱息事宁人", tag: "灵石-35｜财露-8", eff: { stones: -35, exposureAdd: -8 } }
    ]},
    { id: "EV-EX-16", tier: "opportunity", realm: "灵界", title: "忘川渡魂人", text: "鬼门关外摆渡人讨一壶烈酒，交换半句关于生死簿缺页的秘密。", options: [
      { text: "赠一盏赤檀灵茶", tag: "神魂+8｜心魔-20｜修为+2400", eff: { body: { 神魂: 8 }, demon: -20, exp: 2400 } },
      { text: "给几块灵石了事", tag: "灵石-25｜道源+45", eff: { stones: -25, ess: 45 } }
    ]},
    { id: "EV-EX-17", tier: "small", realm: "灵界", title: "黑白无常过境", text: "阴雾散开，黑白无常勾走一名强行逆寿的邪修。", options: [
      { text: "收敛气息静观轮回", tag: "悟性+2｜心魔-15", eff: { insight: 2, demon: -15 } },
      { text: "拾取邪修遗落碎囊", tag: "灵石+55｜财露+8", eff: { stones: 55, exposureAdd: 8 } }
    ]},
    { id: "EV-EX-18", tier: "opportunity", realm: "灵界", title: "散仙前辈指点", text: "雷泽荒崖遇一名渡劫兵解三千年的老散仙，愿以避雷心得换丹药。", options: [
      { text: "敬献清心丹诚心请教", tag: "筋骨+6｜神魂+6｜修为+3600", eff: { body: { 筋骨: 6, 神魂: 6 }, exp: 3600 } },
      { text: "交换一张封蚀符方", tag: "封蚀符+2｜修为+1800", eff: { items: { "FU-023": 2 }, exp: 1800 } }
    ]},
    { id: "EV-EX-19", tier: "small", realm: "any", title: "药圃灵虫报春", text: "清晨露珠滚动，几只灵蝶停在新抽芽的灵草叶尖。", options: [
      { text: "任其采蜜滋养灵气", tag: "药渣灰+1｜修为+35", eff: { items: { "HUI-01": 1 }, exp: 35 } },
      { text: "顺手收露调息", tag: "灵泉水+2｜灵力+30%", eff: { items: { "CAO-075": 2 }, qiPct: 0.3 } }
    ]},
    { id: "EV-EX-20", tier: "small", realm: "any", title: "炉火夜鸣", text: "半夜掌心太清八卦炉轻轻震颤，似在回味哪段古早往事。", options: [
      { text: "以神念轻抚安抚灰团", tag: "老君魂力+8｜心魔-10", eff: { soulAdd: 8, demon: -10 } },
      { text: "借余火淬炼筋骨", tag: "筋骨+2｜炉壁+4", eff: { body: { 筋骨: 2 }, wallAdd: 4 } }
    ]},
    { id: "EV-EX-21", tier: "opportunity", realm: "仙界", title: "清尘巷废仙器", text: "仙奴市场堆着一筐生锈的断剑残戟，连最低阶仙人都嫌费仙晶修复。", options: [
      { text: "全包下来投入八卦炉解", tag: "仙晶-40｜道源+420｜矿渣灰+3", eff: { stones: -40, ess: 420, items: { "HUI-03": 3 } } },
      { text: "挑一把趁手旧铁留作阵基", tag: "粗灵铁+8｜修为+15000", eff: { items: { "CAI-001": 8 }, exp: 15000 } }
    ]},
    { id: "EV-EX-22", tier: "opportunity", realm: "仙界", title: "五庄观童子讨茶", text: "明月清风二童路过，闻见你煮的赤檀灵茶直咽口水。", options: [
      { text: "大方请喝一壶", tag: "赤檀叶-1｜功德+8｜神魂+12", eff: { items: { "CAO-073": -1 }, merit: 8, body: { 神魂: 12 } } },
      { text: "换一捧观中落叶肥田", tag: "净蚀灰+3｜仙晶+80", eff: { items: { "HUI-05": 3 }, stones: 80 } }
    ]},
    { id: "EV-EX-23", tier: "opportunity", realm: "仙界", title: "瑶池小仙女求助", text: "瑶池外园几株灵桃染了轻微蚀斑，急需净蚀灰。", options: [
      { text: "赠一袋净蚀灰救急", tag: "净蚀灰-1｜三千年蟠桃+1", eff: { items: { "HUI-05": -1, "MYTH-P3000": 1 }, merit: 10 } },
      { text: "指点引火焚浊之法", tag: "仙晶+180｜悟性+2", eff: { stones: 180, insight: 2 } }
    ]},
    { id: "EV-EX-24", tier: "friction", realm: "仙界", title: "穷仙人拦路抢劫", text: "两名刚飞升不久的寒酸散仙连兵器都没有，举着木棍想打劫你几块仙晶。", options: [
      { text: "赏两枚下品仙丹打发", tag: "仙晶-10｜功德+5｜财露-8", eff: { stones: -10, merit: 5, exposureAdd: -8 } },
      { text: "释放威压喝退", tag: "道心·问+0.3｜修为+18000", eff: { dao: { 问: 0.3 }, exp: 18000 } }
    ]},
    { id: "EV-EX-25", tier: "risk", realm: "仙界", title: "天庭封神暗查", text: "伪凌霄仙庭密探正在清查暗中修炼无主大道的散修。", options: [
      { text: "躲入炉中界数月", tag: "财露-20｜炉壁-6", eff: { exposureAdd: -20, wallAdd: -6 } },
      { text: "假扮丹霞采买混过去", tag: "仙晶-60｜财露-15", eff: { stones: -60, exposureAdd: -15 } }
    ]},
    { id: "EV-EX-26", tier: "opportunity", realm: "神界", title: "古神药园残根", text: "神荒边域一片枯焦药园深处，竟还藏着半株未死透的神药嫩芽。", options: [
      { text: "以净蚀灰与炉灰盘活", tag: "净蚀灰-1｜道源+1200｜修为+120000", eff: { items: { "HUI-05": -1 }, ess: 1200, exp: 120000 } },
      { text: "移栽入炉中神国", tag: "筋骨+20｜神魂+20", eff: { body: { 筋骨: 20, 神魂: 20 } } }
    ]},
    { id: "EV-EX-27", tier: "small", realm: "神界", title: "底层神将讨薪", text: "三名刚凝神格的底层神将苦笑：无人供奉香火，连神晶都买不起。", options: [
      { text: "收编入万炉神国", tag: "神晶-120｜功德+12｜神魂+15", eff: { stones: -120, merit: 12, body: { 神魂: 15 } } },
      { text: "传授炉解废器糊口法", tag: "功德+6｜悟性+2", eff: { merit: 6, insight: 2 } }
    ]},
    { id: "EV-EX-28", tier: "opportunity", realm: "神界", title: "无名星墓残碑", text: "陨落星骸上刻着半句上古真言：“炉火不争高下，只争生生不息。”", options: [
      { text: "静坐参悟数载", tag: "神魂+35｜心魔-40｜修为+240000", eff: { body: { 神魂: 35 }, demon: -40, exp: 240000 } },
      { text: "拓印碑纹带回宗门", tag: "道源+1600｜功德+10", eff: { ess: 1600, merit: 10 } }
    ]},
    { id: "EV-EX-29", tier: "small", realm: "any", reqLaojun: true, title: "老君偷吃灵谷糕", text: "半夜回厨房，发现白发仙翁嘴角粘着灵谷糕屑，正一本正经背着手看月亮。", options: [
      { text: "装没看见再多蒸一笼", tag: "灵谷-1｜老君魂力+12｜心情+20", eff: { items: { "CAO-003": -1 }, soulAdd: 12, mood: 20 } },
      { text: "笑问老君再要一张古丹方", tag: "悟性+1｜修为+60", eff: { insight: 1, exp: 60 } }
    ]},
    { id: "EV-EX-30", tier: "small", realm: "any", minCh: 2, reqComp: "su", title: "道侣拌嘴分灵石", text: "苏青梧与白阿离为了“下趟拍卖先买火引还是买机关匣”吵得面红耳赤。", options: [
      { text: "各发一半都哄开心", tag: "灵石-8｜心情+25｜心魔-12", eff: { stones: -8, mood: 25, demon: -12 } },
      { text: "提议一起炼丹赚翻倍再买", tag: "修为+55｜药渣灰+2", eff: { exp: 55, items: { "HUI-01": 2 } } }
    ]},
    { id: "EV-EX-31", tier: "opportunity", realm: "any", title: "闭关偶得灵犀", text: "炉烟袅袅，你忽然对往日百思不得其解的控火手法豁然开朗！", options: [
      { text: "顺势巩固神念", tag: "神魂+4｜修为+90", eff: { body: { 神魂: 4 }, exp: 90 } },
      { text: "趁机温炉炼壁", tag: "炉壁+10｜道源+14", eff: { wallAdd: 10, ess: 14 } }
    ]},
    { id: "EV-EX-32", tier: "small", realm: "any", title: "凡人村童送花", text: "山脚小村的孩童采了一把野花放在青芜山门外，感谢你们去年救活庄稼。", options: [
      { text: "收下野花回报灵谷", tag: "灵谷-1｜功德+4｜心魔-15", eff: { items: { "CAO-003": -1 }, merit: 4, demon: -15 } },
      { text: "默默微笑守住心念", tag: "道心·护+0.2｜功德+2", eff: { dao: { 护: 0.2 }, merit: 2 } }
    ]}
  ];
  if (BMYL.Events && Array.isArray(BMYL.Events.XUN_POOL)) {
    EXTRA.forEach(e => BMYL.Events.XUN_POOL.push(e));
  }
})();
