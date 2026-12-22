/* 补全版：36 条分界域周期事件 + 16 条奇遇事件（填补 v0.9 §8.2 待细化项） */
window.BMYL = window.BMYL || {};

BMYL.Events = {
  // 36 条手写周期事件（分档：small / opportunity / friction / risk）
  XUN_POOL: [
    // --- 日常小事件（small） ---
    { id: "EVT-01", tier: "small", realm: "any", title: "阿团偷吃灵谷",
      text: "清晨打开粮缸，吞金貂阿团鼓着两腮坐在米堆里，爪边还粘着半块灵谷糕。",
      options: [
        { text: "罚它去器坊闻一天废铁", tag: "容+0.1｜道源+4", eff: { ess: 4, dao: { 容: 0.1 } } },
        { text: "顺手再塞它半块糕", tag: "护+0.2｜灵谷-1｜心情+", eff: { items: { "CAO-003": -1 }, mood: 10, dao: { 护: 0.2 } } }
      ] },
    { id: "EVT-02", tier: "small", realm: "any", title: "雨后灵田生异草",
      text: "夜雨初歇，灵田埂边冒出一株叶片带银霜的不知名嫩草，灵机清澈。",
      options: [
        { text: "小心移栽进田", tag: "青芜草+2", eff: { items: { "CAO-001": 2 } } },
        { text: "蹲在田埂细看脉络", tag: "问+0.2｜修为+25", eff: { exp: 25, dao: { 问: 0.2 } } }
      ] },
    { id: "EVT-03", tier: "small", realm: "any", title: "废器堆里翻出旧纹残片",
      text: "清理炉边杂物时，摸出一块刻着古老回旋纹路的碎铜片，微微发烫。",
      options: [
        { text: "直接炉解回收", tag: "道源+6｜炉材+1", eff: { ess: 6, items: { "CAI-001": 1 } } },
        { text: "留作图鉴摹画", tag: "问+0.2｜悟性+1", eff: { insight: 1, dao: { 问: 0.2 } } }
      ] },
    { id: "EVT-04", tier: "small", realm: "any", title: "邻院来借灵墨",
      text: "隔壁老符师手抖洒了墨砚，厚着脸皮来借一盅灵泉水与几张符纸。",
      options: [
        { text: "慨然相赠", tag: "护+0.2｜引火符+1｜功德+1", eff: { items: { "CAO-075": -1, "FU-001": 1 }, merit: 1, dao: { 护: 0.2 } } },
        { text: "按市价折灵石", tag: "灵石+3｜问+0.1", eff: { stones: 3, dao: { 问: 0.1 } } }
      ] },
    { id: "EVT-05", tier: "small", realm: "any", title: "过路老乞翁求一碗热饭",
      text: "黄昏风紧，门外蜷着个衣衫褴褛的老汉，手里攥着个裂口的粗陶碗。",
      options: [
        { text: "盛一碗灵谷粥请他进屋", tag: "护+0.3｜功德+1｜灵谷-1", eff: { items: { "CAO-003": -1 }, merit: 1, dao: { 护: 0.3 }, mood: 6 } },
        { text: "给两枚灵石让他去镇上", tag: "灵石-2｜容+0.1", eff: { stones: -2, dao: { 容: 0.1 } } }
      ] },
    { id: "EVT-06", tier: "small", realm: "any", title: "夜里炉盖自鸣",
      text: "子时三刻，百炼炉发出极轻的嗡鸣，灰团缩成一团咕哝：“……别把八封看成八卦。”",
      options: [
        { text: "轻叩炉壁温声安抚", tag: "容+0.2｜心魔-5", eff: { demon: -5, dao: { 容: 0.2 } } },
        { text: "拿炭笔临摹炉纹", tag: "问+0.2｜修为+20", eff: { exp: 20, dao: { 问: 0.2 } } }
      ] },
    { id: "EVT-07", tier: "small", realm: "any", title: "旧物箱里的半封信",
      text: "箱底夹层掉出半封发黄信笺，是父亲当年没写完的家书：“炉子不是用来供着的……”",
      options: [
        { text: "收好贴身存放", tag: "护+0.2｜心魔-8", eff: { demon: -8, dao: { 护: 0.2 } } },
        { text: "细查信纸上的水渍地址", tag: "问+0.2｜修为+30", eff: { exp: 30, dao: { 问: 0.2 } } }
      ] },
    { id: "EVT-08", tier: "small", realm: "any", minCh: 2, reqComp: "su", title: "苏青梧熬夜改方",
      text: "天快亮时丹房灯还亮着，苏青梧趴在案上睡着了，手边堆着十几种配伍草稿。",
      options: [
        { text: "给她披上外衫煮碗灵茶", tag: "护+0.2｜心情+8", eff: { mood: 8, dao: { 护: 0.2 } } },
        { text: "默默收拾药渣入灰堆", tag: "回元灰+1｜容+0.1", eff: { items: { "HUI-01": 1 }, dao: { 容: 0.1 } } }
      ] },
    { id: "EVT-09", tier: "small", realm: "any", minCh: 2, reqComp: "bai", title: "白阿离擦拭百机匣",
      text: "院中传来咔哒咔哒的机括声，白阿离正在给一只新做的机关小雀调校弹簧。",
      options: [
        { text: "帮她配一点粗灵铁", tag: "炉材-1｜道源+6｜修为+20", eff: { items: { "CAI-001": -1 }, ess: 6, exp: 20 } },
        { text: "请她演示拉桥机括", tag: "问+0.2｜悟性+1", eff: { insight: 1, dao: { 问: 0.2 } } }
      ] },
    { id: "EVT-10", tier: "small", realm: "any", minCh: 2, reqComp: "sang", title: "桑禾与红绳",
      text: "桑禾坐在门槛上编新的祈福红绳，说哪怕远离青芜坞，也要记得赤檀的颜色。",
      options: [
        { text: "一起编一条系在门环", tag: "容+0.2｜灵愿+2", eff: { wish: 2, dao: { 容: 0.2 } } },
        { text: "泡壶赤檀灵茶围炉听故事", tag: "心魔-6｜心情+8", eff: { demon: -6, mood: 8 } }
      ] },
    { id: "EVT-11", tier: "small", realm: "any", title: "丹渣堆生出暖意",
      text: "腐熟了十天的回元灰冒出淡淡白气，温度恰好，正是极好的田肥。",
      options: [
        { text: "立刻收入灰缸备用", tag: "回元灰+2", eff: { items: { "HUI-01": 2 } } },
        { text: "分出一份给灵田试肥", tag: "田力+1｜青芜草+1", eff: { fieldFert: 1, items: { "CAO-001": 1 } } }
      ] },
    { id: "EVT-12", tier: "small", realm: "灵界", title: "潮汐捎来漂流木",
      text: "玄溟潮退，码头礁石上搁浅了一截浸满水灵机的浮木，还缠着海藻。",
      options: [
        { text: "捞回器坊备用", tag: "炉材+2｜道源+8", eff: { items: { "CAI-001": 2 }, ess: 8 } },
        { text: "把小蟹海贝放回潮滩", tag: "容+0.2｜灵愿+2", eff: { wish: 2, dao: { 容: 0.2 } } }
      ] },
    { id: "EVT-13", tier: "small", realm: "灵界", minCh: 16, title: "古战场残甲呜咽",
      text: "夜风掠过断矛与残甲，发出类似叹息的低响，似有旧魂不愿散去。",
      options: [
        { text: "点一炷安魂香默哀", tag: "功德+1｜灵愿+4", eff: { merit: 1, wish: 4 } },
        { text: "炉解其中蚀锈", tag: "道源+18｜业力+0.2", eff: { ess: 18, debt: 0.2 } }
      ] },
    { id: "EVT-14", tier: "small", realm: "仙界", title: "清尘巷的灯笼",
      text: "阿素在巷口挂起几盏纸糊灯笼，说太初的仙光太冷，还是人间油灯暖眼。",
      options: [
        { text: "留几枚灵石添灯油", tag: "灵石-5｜功德+2｜护+0.2", eff: { stones: -5, merit: 2, dao: { 护: 0.2 } } },
        { text: "帮着修好歪掉的灯架", tag: "灵愿+5｜心魔-10", eff: { wish: 5, demon: -10 } }
      ] },
    // --- 机会事件（opportunity） ---
    { id: "EVT-15", tier: "opportunity", realm: "any", title: "邻山散修求丹",
      text: "一位风尘仆仆的散修在院外徘徊，听闻丹香愿以重礼求换一炉回春丹。",
      options: [
        { text: "以一粒回春丹换灵石", tag: "青芜回春丹-1｜灵石+14", eff: { items: { "DAN-001": -1 }, stones: 14, merit: 0.5 } },
        { text: "请他喝碗茶听他讲外地见闻", tag: "容+0.2｜修为+45", eff: { exp: 45, dao: { 容: 0.2 } } },
        { text: "婉拒闭门", tag: "无得失", eff: {} }
      ] },
    { id: "EVT-16", tier: "opportunity", realm: "any", title: "坊市贱卖“废炉”",
      text: "旧货摊主甩卖一口熏得漆黑的坏丹炉，叫价六枚灵石，说是无人要的破铜。",
      options: [
        { text: "买下炉解回收", tag: "灵石-6｜道源+15｜炉材+2", eff: { stones: -6, ess: 15, items: { "CAI-001": 2 } } },
        { text: "细问来历不买", tag: "问+0.1｜修为+20", eff: { exp: 20, dao: { 问: 0.1 } } }
      ] },
    { id: "EVT-17", tier: "opportunity", realm: "any", title: "百草行商收药",
      text: "行商挂出牌子，愿以高于坊市两成的价格收购青芜草与回春花。",
      options: [
        { text: "卖出一株青芜草", tag: "青芜草-1｜灵石+5", eff: { items: { "CAO-001": -1 }, stones: 5 } },
        { text: "反购两份灵泉水", tag: "灵石-2｜灵泉水+2", eff: { stones: -2, items: { "CAO-075": 2 } } },
        { text: "暂不交易", tag: "无得失", eff: {} }
      ] },
    { id: "EVT-18", tier: "opportunity", realm: "any", title: "游方丹徒讨教火候",
      text: "一名沾满灰尘的小丹徒蹲在墙根外偷学控火，被你撞个正着，羞得满脸通红。",
      options: [
        { text: "指点他半炷香", tag: "功德+1｜护+0.2｜修为+35", eff: { merit: 1, exp: 35, dao: { 护: 0.2 } } },
        { text: "赠他一份回元灰配比", tag: "容+0.3｜灵愿+3", eff: { wish: 3, dao: { 容: 0.3 } } }
      ] },
    { id: "EVT-19", tier: "opportunity", realm: "any", title: "灵泉小涨",
      text: "近日灵脉清朗，院角泉眼咕嘟咕嘟多涌出几缕甘洌灵水。",
      options: [
        { text: "装瓶储备", tag: "灵泉水+3", eff: { items: { "CAO-075": 3 } } },
        { text: "就地静坐纳灵", tag: "修为+55｜负荷-15%", eff: { exp: 55, loadPct: -0.15 } }
      ] },
    { id: "EVT-20", tier: "opportunity", realm: "any", title: "故人捎来矿砂",
      text: "驿卒送来一包用粗麻裹紧的粗灵铁，说是谢你上回顺手修补过的门栓。",
      options: [
        { text: "笑纳收进器坊", tag: "炉材+3｜灵石+5", eff: { items: { "CAI-001": 3 }, stones: 5 } },
        { text: "回赠一张引火符", tag: "引火符-1｜功德+1", eff: { items: { "FU-001": -1 }, merit: 1 } }
      ] },
    { id: "EVT-21", tier: "opportunity", realm: "any", title: "残碑微光",
      text: "郊外荒坡塌出一角旧石碑，上面刻着半段吐纳口诀。",
      options: [
        { text: "拓印研读", tag: "悟性+1｜修为+60", eff: { insight: 1, exp: 60 } },
        { text: "立块木牌免得被人踩塌", tag: "功德+1｜灵愿+2", eff: { merit: 1, wish: 2 } }
      ] },
    { id: "EVT-22", tier: "opportunity", realm: "灵界", title: "浮光商船下单",
      text: "钱潮生手下的账房来询价，愿收一批低丹毒的丹药与修炉辅材。",
      options: [
        { text: "接下修炉零活", tag: "灵石+45｜道源+15", eff: { stones: 45, ess: 15 } },
        { text: "换取寒髓草一株", tag: "寒髓草+1", eff: { items: { "CAO-025": 1 } } }
      ] },
    { id: "EVT-23", tier: "opportunity", realm: "灵界", minCh: 16, title: "归灵派暗哨送粮",
      text: "姜砺派来的斥候留下一包朱明火枣与一份巡逻路线图。",
      options: [
        { text: "收下火枣", tag: "朱明火枣+1｜修为+120", eff: { items: { "CAO-041": 1 }, exp: 120 } },
        { text: "回赠疗伤丹药", tag: "功德+2｜灵愿+6", eff: { merit: 2, wish: 6 } }
      ] },
    { id: "EVT-24", tier: "opportunity", realm: "any", title: "百炉堂口小比",
      text: "年轻弟子们聚在空地切磋炼体与制符，请你评点。",
      options: [
        { text: "亲自下场喂招", tag: "炉勋+25｜修为+50", eff: { sectContrib: 25, exp: 50 } },
        { text: "夸赞手艺最稳的杂役学徒", tag: "容+0.3｜功德+1", eff: { merit: 1, dao: { 容: 0.3 } } }
      ] },
    // --- 摩擦事件（friction） ---
    { id: "EVT-25", tier: "friction", realm: "any", title: "天序院税吏上门",
      text: "两名蓝袍吏员叩门，冷冷道：“杂脉开炉也得缴灵机清查税。”",
      options: [
        { text: "破财消灾交税", tag: "灵石-10｜浊气-2", eff: { stones: -10, turbidity: -2 } },
        { text: "据理力争算灵机账", tag: "问+0.3｜可能免税", eff: { dao: { 问: 0.3 }, stones: -3 } },
        { text: "冷面送客（记仇）", tag: "护+0.2｜业力+0.5", eff: { dao: { 护: 0.2 }, debt: 0.5 } }
      ] },
    { id: "EVT-26", tier: "friction", realm: "any", title: "同行压价传谣",
      text: "街角药铺散布流言，说你家丹药“用炉灰炼的，吃不得”。",
      options: [
        { text: "当众切开丹纹自证", tag: "问+0.2｜灵石+10｜声望+", eff: { stones: 10, merit: 1, dao: { 问: 0.2 } } },
        { text: "一笑置之省去口舌", tag: "容+0.2｜心魔-4", eff: { demon: -4, dao: { 容: 0.2 } } }
      ] },
    { id: "EVT-27", tier: "friction", realm: "any", title: "灵脉微微渗浊",
      text: "地脉节点冒出一缕浑黄浊气，田叶边缘略微发蔫。",
      options: [
        { text: "休耕五天净浊", tag: "浊气-5｜灵田产暂缓", eff: { turbidity: -5 } },
        { text: "以封蚀符镇压", tag: "封蚀符-1｜浊气-8", eff: { items: { "FU-023": -1 }, turbidity: -8 } }
      ] },
    { id: "EVT-28", tier: "friction", realm: "any", title: "同伴旧伤微痛",
      text: "变天雨潮，同行者护体时留下的暗伤隐隐作痛。",
      options: [
        { text: "亲自煎药温养", tag: "护+0.3｜气血-5｜心情+", eff: { hpFlat: -5, mood: 10, dao: { 护: 0.3 } } },
        { text: "请医购买药膏", tag: "灵石-8｜心情+8", eff: { stones: -8, mood: 8 } }
      ] },
    { id: "EVT-29", tier: "friction", realm: "any", title: "炉壁积灰过厚",
      text: "连轴转了好些天，炉壁内侧结了一层暗红焦垢，温度偏高。",
      options: [
        { text: "仔细刮下作炉壁灰", tag: "回元灰+1｜炉壁+6", eff: { items: { "HUI-01": 1 }, wallAdd: 6 } },
        { text: "草草继续烧火", tag: "炉壁-8｜浊气+2", eff: { wallAdd: -8, turbidity: 2 } }
      ] },
    { id: "EVT-30", tier: "friction", realm: "any", title: "蚀鼠潜入药圃",
      text: "几只灰毛蚀鼠半夜啃坏了两株药苗。",
      options: [
        { text: "放阿团驱赶", tag: "道源+8｜浊气+1", eff: { ess: 8, turbidity: 1 } },
        { text: "施引火符惊走", tag: "引火符-1｜保护灵田", eff: { items: { "FU-001": -1 }, fieldFert: 1 } }
      ] },
    // --- 风险/灾劫前兆事件（risk） ---
    { id: "EVT-31", tier: "risk", realm: "any", title: "蚀雾漫过田埂",
      text: "灰紫色蚀雾贴地滚来，空气里弥漫着铁锈与腐草味。",
      options: [
        { text: "立炉解清雾", tag: "道源+14｜炉壁-6｜气血-10%", eff: { ess: 14, wallAdd: -6, hpPct: -0.1 } },
        { text: "耗封蚀符封镇", tag: "封蚀符-1｜浊气-4", eff: { items: { "FU-023": -1 }, turbidity: -4 } },
        { text: "暂避屋内保人", tag: "灵谷-2｜浊气+3", eff: { items: { "CAO-003": -2 }, turbidity: 3 } }
      ] },
    { id: "EVT-32", tier: "risk", realm: "any", title: "心魔低语",
      text: "夜梦里你回到空无一人的破屋，耳边响起天序判词：“杂脉无缘仙途。”",
      options: [
        { text: "默诵家训稳住道心", tag: "问+0.3｜心魔-12", eff: { demon: -12, dao: { 问: 0.3 } } },
        { text: "起身生火煮一壶热茶", tag: "容+0.3｜心魔-8｜负荷-10%", eff: { demon: -8, loadPct: -0.1, dao: { 容: 0.3 } } }
      ] },
    { id: "EVT-33", tier: "risk", realm: "any", title: "地脉震颤",
      text: "地底传来闷雷般的轰响，聚灵阵阵纹闪烁不定。",
      options: [
        { text: "主动降频护住地脉", tag: "浊气-3｜灵石-5", eff: { turbidity: -3, stones: -5 } },
        { text: "借震荡强行采灵", tag: "灵石+22｜负荷+15%｜浊气+4", eff: { stones: 22, loadPct: 0.15, turbidity: 4 } }
      ] },
    { id: "EVT-34", tier: "risk", realm: "any", title: "暗巷盯梢",
      text: "归途觉得背后有目光如芒，似乎有人盯上了你手里的破炉。",
      options: [
        { text: "绕路回炉中庐避风头", tag: "气血回复｜灵石-4", eff: { stones: -4, hpPct: 0.15 } },
        { text: "设伏喝退", tag: "道源+16｜负荷+12%", eff: { ess: 16, loadPct: 0.12 } }
      ] },
    { id: "EVT-35", tier: "risk", realm: "any", title: "丹毒暗涌",
      text: "经脉里积累的微弱丹毒在深夜隐隐燥热。",
      options: [
        { text: "运功逼出半层", tag: "丹毒-0.6｜灵力-20%", eff: { toxin: -0.6, qiPct: -0.2 } },
        { text: "喝一盏清凉灵泉", tag: "灵泉水-1｜丹毒-0.4", eff: { items: { "CAO-075": -1 }, toxin: -0.4 } }
      ] },
    { id: "EVT-36", tier: "risk", realm: "归墟", title: "无名低语 · 废料潮",
      text: "归墟雾海中飘来无数碎裂法宝与被遗忘的名字，试图拽动你的神魂。",
      options: [
        { text: "以炉解拆解其中残韵", tag: "道源+45｜心魔+8", eff: { ess: 45, demon: 8 } },
        { text: "轻声念出一个名字稳心", tag: "功德+2｜心魔-12", eff: { merit: 2, demon: -12 } }
      ] }
  ],

  // 16 条奇遇事件（每条一次性、必有前置或代价）
  ENCOUNTERS: [
    { id: "ENC-01", name: "古战场残图", minLv: 1, cost: "耗气血15%", text: "荒坡塌陷露出古修遗冢一角，石盒里压着半张灵脉图。", eff: { hpPct: -0.15, stones: 25, ess: 20, exp: 80 } },
    { id: "ENC-02", name: "老符师遗墨", minLv: 3, cost: "立誓替他送家书", text: "断亭下遇见临终老符师，他把一盒上品朱砂与三张封蚀符塞给你。", eff: { items: { "FU-023": 3, "FU-010": 2 }, merit: 2, dao: { 护: 0.4 } } },
    { id: "ENC-03", name: "月下顿悟", minLv: 4, cost: "心魔+5", text: "望着炉中余烬明灭，你忽然明白“相克亦可成逆序”，灵机流转一瞬豁然开朗！", eff: { exp: 180, insight: 2, demon: 5, dao: { 问: 0.5 } } },
    { id: "ENC-04", name: "青玉兽卵", minLv: 6, cost: "消耗灵谷5份", text: "采药时在岩缝救下一枚濒凉兽卵，以灵谷温养竟孵出一缕温润生机。", eff: { items: { "CAO-003": -5 }, wish: 6, ess: 30, body: { 丹田: 4 } } },
    { id: "ENC-05", name: "丹霞废丹堆", minLv: 6, cost: "浊气+4", text: "丹霞谷后墙倾倒的废丹渣无人问津，对你却是最好的回元灰与道源矿！", eff: { ess: 35, items: { "HUI-01": 4 }, turbidity: 4 } },
    { id: "ENC-06", name: "残破铜钟共鸣", minLv: 9, cost: "负荷+20%", text: "一口锈钟随百炼炉共振，震出一缕锻骨金气。", eff: { loadPct: 0.2, body: { 筋骨: 5 }, exp: 200 } },
    { id: "ENC-07", name: "雷击古椿", minLv: 14, cost: "气血-20%", text: "雷暴过后，山崖古椿焦芯里凝着一段百年雷击木。", eff: { hpPct: -0.2, items: { "CAO-018": 2 }, exp: 260 } },
    { id: "ENC-08", name: "茶楼旧闻·神火考残页", minLv: 11, cost: "灵石-12", text: "说书人悄悄塞给你一页发黄残书，记载着“九天离火实为南明离火误传”。", eff: { stones: -12, insight: 2, exp: 240, dao: { 问: 0.4 } } },
    { id: "ENC-09", name: "无主小灵泉", minLv: 16, cost: "花十天整修", text: "在山谷背阴处发现一汪微弱灵泉，汲取一缕清液洗髓经脉。", eff: { body: { 经脉: 6 }, toxin: -1.5, exp: 420 } },
    { id: "ENC-10", name: "器匠古锤印", minLv: 20, cost: "炉材-4", text: "天工器冢暗格里发现刻着“百炼”二字的试锤石，与父锤同源。", eff: { items: { "CAI-001": -4 }, wallAdd: 20, body: { 筋骨: 8 }, insight: 2 } },
    { id: "ENC-11", name: "浮光贝珠", minLv: 26, cost: "耗灵力30%", text: "潮滩拾得一枚含着潮汐韵律的珍珠，神魂顿时澄明。", eff: { qiPct: -0.3, body: { 神魂: 10 }, wish: 10, exp: 1200 } },
    { id: "ENC-12", name: "万契古碑", minLv: 32, cost: "容+0.5", text: "抚过被苔藓覆盖的兽盟古誓，理解“契不是占有，是同行”。", eff: { dao: { 容: 0.5 }, wish: 14, exp: 2200 } },
    { id: "ENC-13", name: "神荒星铁", minLv: 39, cost: "气血-18%", text: "陨坑底部埋着一块炽热的古星铁，足以强化炉壁与神识。", eff: { hpPct: -0.18, ess: 260, wallAdd: 25, body: { 筋骨: 12 } } },
    { id: "ENC-14", name: "守灵香火愿", minLv: 44, cost: "功德+3", text: "荒原残祠里仍有一盏未灭的油灯，守祠老人向你道了声谢谢。", eff: { merit: 3, demon: -25, wish: 20, exp: 5000 } },
    { id: "ENC-15", name: "清尘废丹库", minLv: 51, cost: "浊气+6", text: "太初仙域丢弃的废丹堆如小山一般，别人嫌脏，你却炼出磅礴道源。", eff: { ess: 800, turbidity: 6, exp: 8000 } },
    { id: "ENC-16", name: "归墟回响·一粒火种", minLv: 55, cost: "承载考验", text: "虚无之中，你握住了一粒微弱却不肯熄灭的旧火种，悟性大进！", eff: { insight: 4, demon: -30, exp: 12000, body: { 神魂: 18, 丹田: 18 } } }
  ]
};
