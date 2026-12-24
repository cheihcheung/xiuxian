/* 《炉天问道》五位核心同行者 4 阶段独立情缘 / 羁绊支线（反哺主线与终战！） */
window.BMYL = window.BMYL || {};

BMYL.CompanionQuests = {
  su: {
    name: "苏青梧",
    perk: "炼丹极品率+ / 火伤+",
    stages: [
      { stage: 1, title: "拒炼燃寿丹", minLv: 4,  costStones: 8,   reward: { exp: 120, dao: { 护: 0.4 }, items: { "DAN-001": 2 } }, text: "丹霞谷执事暗递燃寿丹方，苏青梧当场拂袖摔炉：“宁可被逐，不拿人命当薪火！”你递上一盏清茶，两人就此结盟。" },
      { stage: 2, title: "地火护小满", minLv: 15, costStones: 25,  reward: { exp: 420, merit: 6, items: { "CAO-017": 2 } }, text: "地火窟热浪翻涌，她硬抗掌印护住丹灵小满：“炼丹若失了本心，火再旺也只是邪焰。”" },
      { stage: 3, title: "丹会决裂",   minLv: 25, costStones: 60,  reward: { exp: 950, body: { 神魂: 8 }, stones: 90 }, text: "百草评鉴会夺魁之夜，苏青梧公开扯下内门玉牌：“我的炉火，往后只归万炉宗！”" },
      { stage: 4, title: "南明栖梧",   minLv: 130,costStones: 300, reward: { exp: 60000, body: { 神魂: 25 }, flames: ["HY-09"] }, text: "瑶池外焰云海，她重凝南明栖梧焰，笑眼盈盈：“终战那日，谁也别想拿幻影冒充我！”" }
    ]
  },
  bai: {
    name: "白阿离",
    perk: "暴击先手+ / 寻宝掉率+",
    stages: [
      { stage: 1, title: "荒骨契试",   minLv: 4,  costStones: 8,   reward: { exp: 120, body: { 筋骨: 4 }, items: { "CORE-10": 1 } }, text: "猎场风雪里，她把半块烤肉扔给你：“不抢我猎物，就算你过关！”" },
      { stage: 2, title: "雷暴紫电",   minLv: 20, costStones: 35,  reward: { exp: 520, body: { 经脉: 6 }, items: { "CORE-100": 1 } }, text: "紫电轰落荒骨原，她扣动百机匣替你挡下雷爪：“欠我一顿灵谷肉，不许赖账！”" },
      { stage: 3, title: "万契归灵",   minLv: 52, costStones: 120, reward: { exp: 4200, ess: 80, merit: 8 }, text: "万契林祖树前，白阿离解开奴印还荒兽自由，阿团欢喜跃上肩头。" },
      { stage: 4, title: "烛夜盟主",   minLv: 120,costStones: 280, reward: { exp: 55000, body: { 筋骨: 30 }, items: { "CORE-10000": 1 } }, text: "降服劫兽烛夜鹿，她挽住你手臂挑眉：“万兽盟主的位置坐稳啦，下一步跟你杀上凌霄！”" }
    ]
  },
  sang: {
    name: "桑禾",
    perk: "灵田产量+ / 回血+",
    stages: [
      { stage: 1, title: "古树红绳",   minLv: 2,  costStones: 4,   reward: { exp: 90, items: { "CAO-001": 4, "HUI-01": 2 } }, text: "青云后山风凉，桑禾给枯萎的古赤檀系上新红绳：“只要还记得浇水，它就一定会再发芽。”" },
      { stage: 2, title: "炉灰盘田",   minLv: 12, costStones: 20,  reward: { exp: 320, items: { "HUI-04": 2, "HUI-05": 1 } }, text: "她笑着捧起太清炉灰撒进废土，不出十日，一片嫩绿灵田生机盎然。" },
      { stage: 3, title: "四灵呼应",   minLv: 55, costStones: 110, reward: { exp: 3800, dao: { 容: 0.6 }, merit: 10 }, text: "赤檀鹿鸣与浮光潮生同时响应，桑禾轻轻拉住你的袖角：“这次再也不用怕守不住祠堂了。”" },
      { stage: 4, title: "生机共主",   minLv: 140,costStones: 320, reward: { exp: 62000, body: { 丹田: 30 }, items: { "MYTH-P3000": 1 } }, text: "三界灵脉因她重焕翠绿，桑禾递来一杯温热灵茶：“打完仗，记得回青云院吃饭呀。”" }
    ]
  },
  xie: {
    name: "谢观澜",
    perk: "炼器省材+ / 破防+",
    stages: [
      { stage: 1, title: "断尺蚀纹",   minLv: 24, costStones: 35,  reward: { exp: 480, ess: 35, items: { "CAI-001": 6 } }, text: "蒙眼器修摸过你掌心炉印，冷峻嘴角微扬：“终于有人把这口炉子擦亮了。”" },
      { stage: 2, title: "古图对纹",   minLv: 30, costStones: 55,  reward: { exp: 800, body: { 筋骨: 10 }, ess: 60 }, text: "天工器冢暗室，两人彻夜重铸炉壁裂纹，交情无需多言。" },
      { stage: 3, title: "天工昭雪",   minLv: 58, costStones: 150, reward: { exp: 5200, dao: { 问: 0.6 }, merit: 10 }, text: "查清当年天工阁被伪仙庭抹除之冤，谢观澜长跪残碑，起身时眼神已如剑般澄澈。" },
      { stage: 4, title: "重铸界柱",   minLv: 160,costStones: 360, reward: { exp: 75000, body: { 筋骨: 35 }, ess: 400 }, text: "南天门下，照胆镜光贯穿云海：“兄弟，这最后一道界柱，我替你锻！”" }
    ]
  },
  yunshu: {
    name: "云舒",
    perk: "神念恢复+ / 抗心魔+",
    stages: [
      { stage: 1, title: "残梦琴音",   minLv: 90, costStones: 200, reward: { exp: 18000, body: { 神魂: 15 }, demon: -25 }, text: "清尘巷雨夜，一曲残缺兜率琴音唤醒你人界旧梦。她浅笑俯身：“好久不见，杂役小道友。”" },
      { stage: 2, title: "前世玉佩",   minLv: 105,costStones: 260, reward: { exp: 28000, body: { 神魂: 20 } }, text: "拼合两半玉佩，原来她曾是太上老君座下丹侍，因护送炉胚被削仙骨坠落清尘。" },
      { stage: 3, title: "重塑仙骨",   minLv: 125,costStones: 350, reward: { exp: 42000, items: { "MYTH-RSG": 1 }, merit: 15 }, text: "以太清丹气与人参果替她重续仙骨，月华照亮清尘巷檐角，她罕见地红了耳根。" },
      { stage: 4, title: "太阴清辉",   minLv: 145,costStones: 420, reward: { exp: 72000, body: { 神魂: 40 }, flames: ["HY-11"] }, text: "太阴真火归心，琴音与炉火共鸣：“往后无论仙庭还是神域，我与你并肩而弹。”" }
    ]
  }
};
