/* v0.8 / v0.9 P0 定稿常数表与世界基础配置 */
window.BMYL = window.BMYL || {};

BMYL.Constants = {
  // Lv1–60 同级基准值 A(L)（v0.8 1.3.6 & v0.9 1.1）
  A_TABLE: [
    0,
    // Lv1–9 引灵
    10, 12, 14, 16, 18, 20, 22, 24, 26,
    // Lv10–15 筑基
    34, 37, 40, 43, 46, 49,
    // Lv16–20 金丹
    62, 66, 70, 74, 78,
    // Lv21–24 元婴
    96, 102, 108, 114,
    // Lv25–32 化神
    134, 141, 148, 155, 162, 169, 176, 183,
    // Lv33–38 炼虚
    204, 214, 224, 234, 244, 254,
    // Lv39–44 合体
    278, 290, 302, 314, 326, 338,
    // Lv45–50 大乘
    366, 381, 396, 411, 426, 441,
    // Lv51–60 渡劫
    474, 492, 510, 528, 546, 564, 582, 600, 618, 636
  ],

  // E(L): 从 Lv 升至 Lv+1 所需修为（v0.8 1.5 全表）
  EXP_TABLE: [
    0,
    // Lv1–9 引灵 (合计 2,820)
    100, 130, 170, 220, 280, 350, 430, 520, 620,
    // Lv10–15 筑基 (合计 6,510)
    750, 850, 980, 1130, 1300, 1500,
    // Lv16–20 金丹 (合计 11,430)
    1900, 2050, 2250, 2480, 2750,
    // Lv21–24 元婴 (合计 19,000)
    3600, 4300, 5100, 6000,
    // Lv25–32 化神 (合计 91,500)
    7200, 8200, 9300, 10500, 11800, 13200, 14800, 16500,
    // Lv33–38 炼虚 (合计 149,200)
    18500, 20800, 23200, 25900, 28800, 32000,
    // Lv39–44 合体 (合计 247,500)
    33500, 35500, 38500, 42500, 46500, 51000,
    // Lv45–50 大乘 (合计 397,000)
    56000, 60000, 64000, 68000, 72000, 77000,
    // Lv51–59 渡劫 (合计 837,000)
    81000, 84000, 87000, 90000, 93000, 96000, 99000, 102000, 105000,
    // Lv60 终局
    0
  ],

  REALMS: [
    { key: "mortal", name: "凡人", minLv: 0, maxLv: 0, lifespan: 70, energy: "气血", color: "#c2b699" },
    { key: "yinling", name: "引灵", minLv: 1, maxLv: 9, lifespan: 100, energy: "气态灵机", color: "#7be3be" },
    { key: "zhuji", name: "筑基", minLv: 10, maxLv: 15, lifespan: 180, energy: "液态真元", color: "#54aee0" },
    { key: "jindan", name: "金丹", minLv: 16, maxLv: 20, lifespan: 350, energy: "固态金丹", color: "#e6b355" },
    { key: "yuanying", name: "元婴", minLv: 21, maxLv: 24, lifespan: 800, energy: "元婴神魂", color: "#ffd982" },
    { key: "huashen", name: "化神", minLv: 25, maxLv: 32, lifespan: 1500, energy: "元神领域", color: "#f08d4d" },
    { key: "lianxu", name: "炼虚", minLv: 33, maxLv: 38, lifespan: 3000, energy: "法则化", color: "#c484ff" },
    { key: "heti", name: "合体", minLv: 39, maxLv: 44, lifespan: 5000, energy: "天人同调", color: "#ff7e70" },
    { key: "dacheng", name: "大乘", minLv: 45, maxLv: 50, lifespan: 10000, energy: "此界巅峰", color: "#ffe7a3" },
    { key: "dujie", name: "渡劫", minLv: 51, maxLv: 60, lifespan: 15000, energy: "引劫仙元", color: "#fff5d6" }
  ],

  // 四时（每季 3 旬，1 岁 = 4 季 = 12 旬 = 120 日）
  SEASONS: [
    { key: "spring", name: "春生", cls: "", farmMul: 1.2, alchemyMul: 1.0, bodyMul: 1.0, exploreMul: 1.0, desc: "灵田与木水功法效率提升，播种/疗养佳" },
    { key: "summer", name: "夏炎", cls: "summer", farmMul: 0.95, alchemyMul: 1.2, bodyMul: 1.0, exploreMul: 1.0, desc: "丹火与器炉效率提升，浊气/水耗略增" },
    { key: "autumn", name: "秋收", cls: "autumn", farmMul: 1.15, alchemyMul: 1.0, bodyMul: 1.0, exploreMul: 1.2, desc: "采药/收获与游历机缘提升，宜囤积" },
    { key: "winter", name: "冬藏", cls: "winter", farmMul: 0.85, alchemyMul: 0.95, bodyMul: 1.25, exploreMul: 0.9, desc: "淬体/温养/闭关效率提升，地脉宜休养" }
  ],

  // 灵根七档（v0.8 P0-1）
  ROOT_TIERS: [
    { key: "tian", name: "纯脉·天品", common: "天灵根", eff: 1.80, weight: 1, purity: 0.95, conflict: 1.0, desc: "单属性极纯，宗门抢人亦树大招风" },
    { key: "shang", name: "纯脉", common: "单灵根", eff: 1.40, weight: 6, purity: 0.82, conflict: 1.0, desc: "单属性纯中高，顺修稳健" },
    { key: "zhongshang", name: "双脉", common: "双灵根", eff: 1.12, weight: 14, purity: 0.72, conflict: 0.90, desc: "两属性并行，若相克需调和" },
    { key: "zhong", name: "三脉", common: "三灵根", eff: 0.95, weight: 22, purity: 0.62, conflict: 0.90, desc: "修士主流，平衡中庸" },
    { key: "xia", name: "驳脉·杂脉", common: "四/五灵根", eff: 0.75, weight: 32, purity: 0.45, conflict: 0.80, desc: "慢且相冲，炉修/逆序/资源流可翻盘" },
    { key: "yi", name: "异脉", common: "变异灵根", eff: 1.25, weight: 8, purity: 0.78, conflict: 1.0, desc: "雷/冰/风/毒/暗，功法贵而战力强" },
    { key: "wu", name: "无脉", common: "无灵根", eff: 0.70, weight: 17, purity: 0.35, conflict: 1.0, desc: "走百艺/体修旁路，靠药浴灵食逆袭" }
  ],

  ROOT_ELEMENTS: ["金", "木", "水", "火", "土"],
  MUTANT_ELEMENTS: ["雷", "冰", "风", "毒", "暗"],

  // 容量四档（v0.8 P0-2：吐纳上限 = 60 × 系数）
  CAPACITIES: [
    { key: "small", name: "小", mul: 0.8, cap: 48, weight: 25 },
    { key: "mid", name: "中", mul: 1.0, cap: 60, weight: 50 },
    { key: "large", name: "大", mul: 1.3, cap: 78, weight: 20 },
    { key: "sea", name: "海", mul: 1.6, cap: 96, weight: 5 }
  ],

  // 体质词条（v0.7 2.4）
  CONSTITUTIONS: [
    { key: "thick_wall", name: "厚壁体", rarity: "常见", bodyMod: { 筋骨: 1 }, desc: "筋骨 +1 格，外防韧性 +10%" },
    { key: "open_vein", name: "通脉体", rarity: "常见", bodyMod: { 经脉: 1 }, desc: "经脉 +1 格，负荷回落 +20%" },
    { key: "wide_dantian", name: "阔膛体", rarity: "常见", bodyMod: { 丹田: 1 }, desc: "丹田 +1 格，安全承载 +10%" },
    { key: "clear_mind", name: "明镜心", rarity: "少见", bodyMod: { 神魂: 1 }, desc: "神魂 +1 格，心魔抗性 +20%" },
    { key: "spirit_nose", name: "灵嗅", rarity: "少见", bodyMod: {}, desc: "辨药寻材敏锐，奇遇与灵田收益 +10%" },
    { key: "twin_vein", name: "双生脉", rarity: "稀有", bodyMod: { 经脉: 1 }, desc: "经脉容量 +1，杂脉内耗减轻" },
    { key: "mortal_bone", name: "凡骨", rarity: "常见", bodyMod: {}, lifeMul: 1.1, desc: "耐磨损，凡人寿元 +10%、炼体省力" }
  ],

  // 出身十种（v0.7 2.5）
  ORIGINS: [
    { key: "farmer", name: "边地药农", skill: "辨草 / 灵植", items: { "CAO-001": 3, "CAO-075": 1 }, stones: 6, dao: { 护: 1, 问: 0, 容: 0 }, heirloom: "祖传药锄" },
    { key: "shopkeeper", name: "杂货铺学徒", skill: "算账 / 修补 / 人情", items: { "CAO-001": 2 }, stones: 10, dao: { 护: 0, 问: 1, 容: 0 }, heirloom: "旧物箱" },
    { key: "hunter", name: "荒野猎户", skill: "追踪 / 狩猎", items: { "CAI-001": 2 }, stones: 7, dao: { 护: 1, 问: 0, 容: 0 }, heirloom: "猎弓断弦" },
    { key: "boatman", name: "码头船工", skill: "水性 / 搬运 / 人脉", items: { "CAO-003": 2 }, stones: 9, dao: { 护: 0, 问: 0, 容: 1 }, heirloom: "系舟铜铃" },
    { key: "apothecary", name: "药铺丹徒", skill: "火候 / 辨丹", items: { "DAN-001": 1, "HUI-01": 1 }, stones: 8, dao: { 护: 0, 问: 1, 容: 0 }, heirloom: "丹方残页" },
    { key: "smith", name: "器匠学徒", skill: "锻打 / 器纹", items: { "CAI-001": 3 }, stones: 8, dao: { 护: 1, 问: 0, 容: 0 }, heirloom: "刻纹旧铁锤" },
    { key: "fallen_clan", name: "破落世家旁支", skill: "礼法 / 典籍", items: { "FU-001": 2 }, stones: 12, dao: { 护: 0, 问: 1, 容: 0 }, heirloom: "残缺族谱" },
    { key: "dustfolk", name: "清尘人后裔", skill: "韧性 / 香火常识", items: { "SHI-01": 2 }, stones: 5, dao: { 护: 0, 问: 0, 容: 1 }, heirloom: "半炷人间香" },
    { key: "rogue_orphan", name: "散修遗孤", skill: "野外求生 / 辨险", items: { "DAN-005": 1 }, stones: 9, dao: { 护: 0, 问: 1, 容: 0 }, heirloom: "半枚玉简" },
    { key: "keeper", name: "守灵人后代", skill: "灵祠 / 灵纹", items: { "FU-023": 1, "CAO-073": 1 }, stones: 6, dao: { 护: 1, 问: 0, 容: 0 }, heirloom: "赤檀拓片" }
  ],

  // 开局引子（v0.7 2.7 d4）
  HOOKS: [
    { key: "guide", name: "引路人", desc: "一位过路老散修愿意教你三段吐纳，并留下一枚破损玉简。" },
    { key: "crisis", name: "危机", desc: "蚀雾逼近村口，税吏又催灵税——你必须在数旬内学会自保。" },
    { key: "encounter", name: "奇遇", desc: "雨夜你在废器堆里摸到一枚滚烫的残印，承载不够暂时无法催动。" },
    { key: "legacy", name: "传承", desc: "祖辈留下一口哑巴小炉与半页旧账，字迹像极了古炉祖的手艺。" }
  ],

  // 炉阶四档（v0.9 4.1）
  FURNACE_TIERS: [
    { key: "fan", name: "凡炉", maxPillTier: 3, maxWall: 100, warmGain: 30, slotBase: 1, shieldMul: 3, shelter: "3人/暖屋", unlockLv: 1 },
    { key: "ling", name: "灵炉", maxPillTier: 6, maxWall: 150, warmGain: 45, slotBase: 3, shieldMul: 7, shelter: "8人/小院级", unlockLv: 21, needStones: 200, needMat: 12 },
    { key: "xuan", name: "玄炉", maxPillTier: 8, maxWall: 220, warmGain: 60, slotBase: 4, shieldMul: 10, shelter: "20人/洞府级", unlockLv: 36, needStones: 1000, needMat: 30 },
    { key: "tian", name: "天炉·归元", maxPillTier: 9, maxWall: 300, warmGain: 80, slotBase: 5, shieldMul: 14, shelter: "不限/随身洞府", unlockLv: 54, needStones: 5000, needMat: 80 }
  ],

  // 神炉八印（v0.5 八封设定篇）
  EIGHT_SEALS: [
    { key: "dan", char: "丹", name: "丹印·百炼", short: "炼丹必极", unlockCh: 3, desc: "有方有料且丹品≤炉阶时成丹100%、必出当前材料可达极品，不出废丹。" },
    { key: "tian", char: "田", name: "田印·回元", short: "炉灰肥田", unlockCh: 3, desc: "丹渣/炉灰/矿渣/兽骨腐熟为回元灰，缩短灵植周期、提质并可复垦蚀土。" },
    { key: "hu", char: "护", name: "护印·三足", short: "三足炉天", unlockCh: 5, desc: "三足为阵，炉盖为盾，炉灰为障。消耗炉火与炉壁耐久提供团队护罩。" },
    { key: "lu", char: "录", name: "录印·照影", short: "炉录招式", unlockCh: 2, desc: "以残韵为墨记录敌人招式并重铸反击，每场每个记录招式限用1次。" },
    { key: "jie", char: "解", name: "解印·归墟", short: "炉解万物", unlockCh: 1, desc: "拆解废器/残符/蚀雾/残韵，回收≤80%精炼投入为源质、炉材与炉灰。" },
    { key: "luo", char: "庐", name: "庐印·炉中", short: "炉中成庐", unlockCh: 3, desc: "炉内自成暖屋与洞府空间，随炉阶扩容，危急时收容活人避难。" },
    { key: "zhen", char: "镇", name: "镇印·界钉", short: "镇界封蚀", unlockCh: 14, desc: "与界钉、旧炉锤及四灵共鸣，镇住界缝与蚀潮，拆分升仙台总阀。" },
    { key: "gui", char: "归", name: "归印·共炉", short: "万炉同燃", unlockCh: 23, desc: "真结局分火万家，把母炉火种投向四界地脉，点燃千万座小炉。" }
  ],

  // 宗门五阶（v0.9 4.5）
  SECT_TIERS: [
    { key: "hut", name: "炉庐（雏形）", minLv: 11, members: 6, veinSupply: 60, wall: 200, netRef: 17 },
    { key: "small", name: "小宗", minLv: 38, members: 30, veinSupply: 200, wall: 1200, netRef: 150 },
    { key: "mountain", name: "山门", minLv: 48, members: 150, veinSupply: 700, wall: 2000, netRef: 600 },
    { key: "great", name: "大宗（四界分号）", minLv: 51, members: 1200, veinSupply: 3000, wall: 3000, netRef: 2500 },
    { key: "alliance", name: "圣地 · 万炉盟", minLv: 60, members: 10000, veinSupply: 8000, wall: 9999, netRef: 6000 }
  ],

  // 五界舆图地点（x/y 百分比布局）
  LOCATIONS: [
    { id: "qingwu", name: "青芜坞", realm: "人界", cls: "", qi: 0.8, danger: 1, x: 14, y: 74, unlockCh: 1, veinCap: 40, desc: "苍梧洲边地小村，百宝斋与古赤檀灵祠所在。灵机稀薄，却是百炼炉藏身之地。" },
    { id: "qixia", name: "栖霞山灵祠", realm: "人界", cls: "", qi: 1.0, danger: 2, x: 24, y: 60, unlockCh: 3, veinCap: 45, desc: "前山蚀雾弥漫，深处有被凿去名字的第107号灵祠地宫与共炉壁画。" },
    { id: "danxia", name: "丹霞城 · 歇云小院", realm: "人界", cls: "", qi: 1.15, danger: 2, x: 35, y: 76, unlockCh: 6, veinCap: 60, desc: "九州丹修重镇，百草评鉴会与一秤斋所在。歇云小院是你的第一座洞府。" },
    { id: "dihuo", name: "地火窟", realm: "人界", cls: "", qi: 1.35, danger: 3, x: 43, y: 60, unlockCh: 7, veinCap: 65, desc: "丹霞谷地火脉深处，藏着赤铜焰、古丹庭壁画与九转丹灵小满。" },
    { id: "huanggu", name: "荒骨原 · 契坛", realm: "人界", cls: "", qi: 1.1, danger: 3, x: 26, y: 42, unlockCh: 8, veinCap: 55, desc: "白牙部祖地，雷暴夜诞紫电炎，契坛镇着荒兽吞月犴。" },
    { id: "qizhong", name: "天工器冢", realm: "人界", cls: "", qi: 1.2, danger: 3, x: 40, y: 40, unlockCh: 9, veinCap: 60, desc: "天工阁废弃器冢，蒙眼器修谢观澜在此守着残尺与八封炉图。" },
    { id: "tianxu", name: "天序城 · 升仙台", realm: "人界", cls: "", qi: 1.5, danger: 4, x: 52, y: 50, unlockCh: 10, veinCap: 80, desc: "天序院中枢。纯脉筛检与抽灵升仙台高耸入云，蚀渣排向归墟。" },
    { id: "lingdu", name: "玄溟灵都 · 旧鲸坞", realm: "灵界", cls: "realm-spirit", qi: 2.0, danger: 3, x: 60, y: 26, unlockCh: 11, veinCap: 120, desc: "灵界浮岛海港，第15章在此旧鲸坞开山立「百炉宗」。" },
    { id: "fuguang", name: "浮光海 · 鲸落", realm: "灵界", cls: "realm-spirit", qi: 2.3, danger: 3, x: 48, y: 18, unlockCh: 12, veinCap: 130, desc: "海眼寒泉生寒溟焰，第二灵浮光沉睡于此。" },
    { id: "wanqi", name: "万契林", realm: "灵界", cls: "realm-spirit", qi: 2.4, danger: 4, x: 70, y: 18, unlockCh: 13, veinCap: 140, desc: "万兽契修圣地，猎契与护灵两派对峙，祖树契坛连接炼虚道试。" },
    { id: "cange", name: "天工残阁", realm: "灵界", cls: "realm-spirit", qi: 2.2, danger: 4, x: 62, y: 42, unlockCh: 14, veinCap: 120, desc: "漂浮于旧界壁残骸的古阁，藏《八封炉图》全卷与界钉图纸。" },
    { id: "shenhuang", name: "神荒古战场", realm: "神界", cls: "realm-god", qi: 3.0, danger: 4, x: 78, y: 34, unlockCh: 16, veinCap: 200, desc: "神界界压沉重，归灵派姜砺在此游击；南麓隐有朱明残巢。" },
    { id: "shouling", name: "守灵原 · 界缝", realm: "神界", cls: "realm-god", qi: 3.2, danger: 5, x: 86, y: 48, unlockCh: 17, veinCap: 220, desc: "第三灵磐岳与蚀化檀母之地；底层界缝是父亲沈拙守炉之所。" },
    { id: "tiangong", name: "衡光天宫 · 主枢", realm: "神界", cls: "realm-god", qi: 3.5, danger: 5, x: 75, y: 58, unlockCh: 19, veinCap: 240, desc: "衡钧镇守的天序主枢，重铸界钉、踏入太初之前最后一关。" },
    { id: "taichu", name: "太初仙域 · 清尘巷", realm: "仙界", cls: "realm-immortal", qi: 4.5, danger: 5, x: 86, y: 20, unlockCh: 21, veinCap: 300, desc: "仙庭底层清尘巷，凡尘香火抗衡纯度天劫。" },
    { id: "wanludian", name: "万炉殿", realm: "仙界", cls: "realm-immortal", qi: 4.8, danger: 5, x: 91, y: 60, unlockCh: 22, veinCap: 320, desc: "仙庭以炼界炉抽灵之地；顶层隐有日炉残室（太阳真火）。" },
    { id: "guixu", name: "归墟炉心", realm: "归墟", cls: "realm-ruin", qi: 0.7, danger: 5, x: 82, y: 78, unlockCh: 23, veinCap: 0, desc: "废灵与蚀海汇聚之地，第四灵墟莲归位、八印全亮之所；炉解收益+50%。" }
  ],

  // 洞府 9 类设施（v0.5 8.11 & v0.8 4.2）
  FACILITIES: [
    { key: "array", name: "聚灵阵", maxLv: 3, unlockCh: 6, costBase: 25, desc: "采集地脉补给入公共储备。过采(>80%连2旬)会地脉疲劳！" },
    { key: "farm", name: "灵田", maxLv: 3, unlockCh: 6, costBase: 18, desc: "种植青芜草、回春花、灵谷。接入回元灰可提升产量与品质。" },
    { key: "alchemy", name: "丹房", maxLv: 3, unlockCh: 6, costBase: 22, desc: "配合百炼炉丹印稳定产极品丹与丹渣（回元灰主原料）。" },
    { key: "forge", name: "器坊", maxLv: 3, unlockCh: 9, costBase: 28, desc: "锻打炉材、铭刻器纹、协助精修炉壁裂纹。" },
    { key: "talisman", name: "符室", maxLv: 3, unlockCh: 9, costBase: 24, desc: "绘制引火/封蚀/金刚等灵符，符灰可入炉解。" },
    { key: "body", name: "淬体室", maxLv: 3, unlockCh: 6, costBase: 20, desc: "全队炼体加厚“炉壁”，负荷回落-50%，防虚不受补。" },
    { key: "pet", name: "育灵室", maxLv: 3, unlockCh: 8, costBase: 20, desc: "温养阿团、栗子等灵宠，提升岗位产出与心情。" },
    { key: "kitchen", name: "厨房茶席", maxLv: 3, unlockCh: 6, costBase: 15, desc: "烹制灵食与赤檀灵茶，用于夜话、清丹毒与稳道心。" },
    { key: "ledger", name: "天衡台", maxLv: 3, unlockCh: 6, costBase: 16, desc: "监控地脉健康、储备、浊气与炉壁状态，自动拆解预警。" }
  ],

  // 底部行动坞：主行动（每旬 1 个）
  XUN_ACTIONS: [
    { key: "cultivate", name: "吐纳修炼", sub: "稳步修为", icon: "qi" },
    { key: "retreat", name: "闭关三旬", sub: "修为×1.3", icon: "meditate" },
    { key: "alchemy", name: "开炉炼丹", sub: "丹印极品", icon: "furnace" },
    { key: "farm", name: "灵田回元", sub: "草谷灰循环", icon: "herb" },
    { key: "body", name: "淬体炼体", sub: "强筋骨载", icon: "body" },
    { key: "explore", name: "游历探索", sub: "遭遇与采集", icon: "compass" },
    { key: "heal", name: "疗伤清毒", sub: "清丹毒负荷", icon: "heal" },
    { key: "warm", name: "温炉修壁", sub: "耐久+30", icon: "repair" },
    { key: "talk", name: "围炉夜话", sub: "道心心境", icon: "tea" }
  ]
};
