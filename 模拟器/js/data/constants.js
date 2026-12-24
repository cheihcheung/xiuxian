/* 《炉天问道》v6.0 常数表：三界27境×9层=243级 · 灵石/仙玉/神晶(1:1,000) · 一~九品直称 */
window.BMYL = window.BMYL || {};

BMYL.Constants = {
  MAX_LEVEL: 243,
  DAYS_PER_STEP: 10,   // 每次周期结算 10 天
  DAYS_PER_SEASON: 30, // 每季 30 天
  DAYS_PER_YEAR: 120,  // 1 年 = 120 天

  // 突破至下一大境界的门槛等级（三界 27 境，每境 9 层，共 26 道破境门槛）
  TRIAL_GATES: {
    9: "zhuji", 18: "jindan", 27: "yuanying", 36: "huashen",
    45: "lianxu", 54: "heti", 63: "dacheng", 72: "dujie",
    81: "renxian", 90: "dixian", 99: "tianxian", 108: "xuanxian",
    117: "jinxian", 126: "taiyi", 135: "daluo", 144: "xianwang", 153: "xianzun",
    162: "shenjiang", 171: "shenyu", 180: "shenling", 189: "shenjun",
    198: "shenzun", 207: "shenwang", 216: "shenhuang", 225: "shendi", 234: "chuangshi"
  },

  // 三界 27 境 × 每境 9 层 = 243 级（严格对齐《修真体系百科_通用基础逻辑》3.8 寿元基准）
  REALMS: [
    { key: "mortal",    world: "人界", sub: "下域", name: "凡人",     minLv: 0,   maxLv: 0,   lifespan: 80,           energy: "凡俗气血", color: "#c2b699" },
    { key: "lianqi",    world: "人界", sub: "下域", name: "炼气",     minLv: 1,   maxLv: 9,   lifespan: 120,          energy: "气态灵气", color: "#7be3be" },
    { key: "zhuji",     world: "人界", sub: "下域", name: "筑基",     minLv: 10,  maxLv: 18,  lifespan: 240,          energy: "液态真元", color: "#54aee0" },
    { key: "jindan",    world: "人界", sub: "下域", name: "金丹",     minLv: 19,  maxLv: 27,  lifespan: 600,          energy: "固态金丹", color: "#e6b355" },
    { key: "yuanying",  world: "人界", sub: "下域", name: "元婴",     minLv: 28,  maxLv: 36,  lifespan: 1200,         energy: "元婴神魂", color: "#ffd982" },
    { key: "huashen",   world: "人界", sub: "上域", name: "化神",     minLv: 37,  maxLv: 45,  lifespan: 3000,         energy: "化凡意境", color: "#f08d4d" },
    { key: "lianxu",    world: "人界", sub: "上域", name: "炼虚",     minLv: 46,  maxLv: 54,  lifespan: 6000,         energy: "法则初凝", color: "#c484ff" },
    { key: "heti",      world: "人界", sub: "上域", name: "合体",     minLv: 55,  maxLv: 63,  lifespan: 12000,        energy: "天人同调", color: "#ff7e70" },
    { key: "dacheng",   world: "人界", sub: "上域", name: "大乘",     minLv: 64,  maxLv: 72,  lifespan: 30000,        energy: "上域巅峰", color: "#ffe7a3" },
    { key: "dujie",     world: "人界", sub: "上域", name: "渡劫",     minLv: 73,  maxLv: 81,  lifespan: 50000,        energy: "九九劫元", color: "#fff5d6" },
    { key: "renxian",   world: "仙界", sub: "仙域", name: "人仙",     minLv: 82,  maxLv: 90,  lifespan: 100000,       energy: "初阶仙元", color: "#9ee6d4" },
    { key: "dixian",    world: "仙界", sub: "仙域", name: "地仙",     minLv: 91,  maxLv: 99,  lifespan: 250000,       energy: "地脉仙元", color: "#80dfc4" },
    { key: "tianxian",  world: "仙界", sub: "仙域", name: "天仙",     minLv: 100, maxLv: 108, lifespan: 500000,       energy: "圆满仙躯", color: "#78d5f5" },
    { key: "xuanxian",  world: "仙界", sub: "仙域", name: "玄仙",     minLv: 109, maxLv: 117, lifespan: 1200000,      energy: "玄妙仙律", color: "#68b5ff" },
    { key: "jinxian",   world: "仙界", sub: "仙域", name: "金仙",     minLv: 118, maxLv: 126, lifespan: 3000000,      energy: "不朽金性", color: "#f5c76b" },
    { key: "taiyi",     world: "仙界", sub: "仙域", name: "太乙金仙", minLv: 127, maxLv: 135, lifespan: 8000000,      energy: "三花聚顶", color: "#ffd884" },
    { key: "daluo",     world: "仙界", sub: "仙域", name: "大罗金仙", minLv: 136, maxLv: 144, lifespan: 20000000,     energy: "超脱长河", color: "#ffb25c" },
    { key: "xianwang",  world: "仙界", sub: "仙域", name: "仙王",     minLv: 145, maxLv: 153, lifespan: 50000000,     energy: "一方仙域", color: "#ff9a52" },
    { key: "xianzun",   world: "仙界", sub: "仙域", name: "仙尊",     minLv: 154, maxLv: 162, lifespan: 100000000,    energy: "仙界绝巅", color: "#ff6f80" },
    { key: "shenjiang", world: "神界", sub: "神域", name: "神将",     minLv: 163, maxLv: 171, lifespan: 300000000,    energy: "初凝神格", color: "#d9b0ff" },
    { key: "shenyu",    world: "神界", sub: "神域", name: "神御",     minLv: 172, maxLv: 180, lifespan: 600000000,    energy: "执掌神权", color: "#c293ff" },
    { key: "shenling",  world: "神界", sub: "神域", name: "神灵",     minLv: 181, maxLv: 189, lifespan: 1500000000,   energy: "完整神性", color: "#b68cff" },
    { key: "shenjun",   world: "神界", sub: "神域", name: "神君",     minLv: 190, maxLv: 198, lifespan: 3000000000,   energy: "法则神国", color: "#ae7eff" },
    { key: "shenzun",   world: "神界", sub: "神域", name: "神尊",     minLv: 199, maxLv: 207, lifespan: 8000000000,   energy: "万法归神", color: "#a575ff" },
    { key: "shenwang",  world: "神界", sub: "神域", name: "神王",     minLv: 208, maxLv: 216, lifespan: 20000000000,  energy: "香火神职", color: "#ffa3da" },
    { key: "shenhuang", world: "神界", sub: "神域", name: "神皇",     minLv: 217, maxLv: 225, lifespan: 50000000000,  energy: "神朝霸主", color: "#ffc2e5" },
    { key: "shendi",    world: "神界", sub: "神域", name: "神帝",     minLv: 226, maxLv: 234, lifespan: 100000000000, energy: "诸天秩序", color: "#ffd278" },
    { key: "chuangshi", world: "神界", sub: "神域", name: "创世神",   minLv: 235, maxLv: 243, lifespan: 999999999999, energy: "造物绝顶", color: "#fff8db" }
  ],

  // 三界正统货币（灵石 / 仙玉 / 神晶，同界与跨界统一 1:1,000）、洞府称呼、界域与品阶映射
  CURRENCY_RATIO: 1000,
  getCurrencyName(lv) { return lv >= 163 ? "神晶" : lv >= 82 ? "仙玉" : "灵石"; },
  getAbodeName(lv)    { return lv >= 163 ? "神国" : lv >= 82 ? "仙府" : lv >= 37 ? "道场" : "洞府"; },
  getWorldForLevel(lv) {
    if (lv >= 163) return "神界";
    if (lv >= 82) return "仙界";
    return "人界";
  },
  getWorldOrder(world) {
    if (world === "神界") return 3;
    if (world === "仙界" || world === "归墟") return 2;
    return 1;
  },
  // 同界 N 境对应同界 N 品（人界 1~9 / 仙界 1~9 / 神界 1~9）
  getMaxTierForLevel(lv) {
    if (lv <= 0) return 1;
    const r = this.getRealmIndex(lv); // 1..27
    return ((r - 1) % 9) + 1;
  },
  // 法宝统一按 1~9 品直称映射（保留旧标签回退兼容）
  getForgeRank(tierName) {
    const m = /^([一二三四五六七八九1-9])品/.exec(String(tierName || ""));
    if (m) {
      const idx = "一二三四五六七八九".indexOf(m[1]);
      return idx >= 0 ? idx + 1 : Number(m[1]);
    }
    if (tierName === "仙品法宝" || tierName === "仙器") return 8;
    if (tierName === "神品法宝" || tierName === "神器") return 9;
    return 1;
  },

  // 品级 × 品阶双轴（正统修仙口径：下品 → 中品 → 上品 → 极品，品阶越高副作用/丹毒越低！）
  QUALITY_GRADES: [
    { key: "xia",   name: "下品", effMul: 0.75, toxinMul: 1.2, costMul: 1.3, recoil: "副作用较大", color: "#9da8ab" },
    { key: "zhong", name: "中品", effMul: 0.90, toxinMul: 0.8, costMul: 1.1, recoil: "轻微反噬", color: "#68c78a" },
    { key: "shang", name: "上品", effMul: 1.10, toxinMul: 0.5, costMul: 1.0, recoil: "稳定可靠", color: "#5db5e6" },
    { key: "ji",    name: "极品", effMul: 1.40, toxinMul: 0.2, costMul: 0.8, recoil: "几乎无副作用", color: "#ffd578" }
  ],

  // 炉影淬丹（v2.3 纯粹淬丹：仅限丹药/废丹，1→1 强制去毒升品，无倍化，禁二次套娃）
  RECAST_RULES: {
    1: { days: 10, wallCost: 2, soulCost: 0, label: "一品淬丹（1→1极品·无倍化）" },
    2: { days: 10, wallCost: 3, soulCost: 4, label: "二品淬丹（1→1极品·无倍化）" },
    3: { days: 20, wallCost: 4, soulCost: 8, label: "三品淬丹（1→1极品·无倍化）" },
    4: { days: 30, wallCost: 6, soulCost: 12, label: "四品淬丹（1→1极品·无倍化）" }
  },

  // 太上老君「五阶段剥洋葱」天庭秘辛解锁表（严禁过早剧透，须随境界 + 喂丹次数解锁）
  LAOJUN_LORE_STAGES: [
    { stage: 1, minLv: 1,   minFed: 0, title: "一阶 · 天上有乱（1分）",
      text: "“天上那帮混账把天庭搅得乌烟瘴气，老道才封炉坠凡。你眼下修为太浅，知道多了只会招杀身大祸——先活下去，定期喂点丹药给老道恢复，等你筑基结丹再问！”" },
    { stage: 2, minLv: 19,  minFed: 2, title: "二阶 · 假旨夺炉（3分）",
      text: "“万余年前有人假借玉帝圣旨逼老道交出八卦炉，想握死金丹与蟠桃、卡住全天庭寿命咽喉、封死飞升万余载！老道不交被打碎仙躯逃下来……幕后牵着哪几位老家伙和外来脏手，等你再强些再说！”" },
    { stage: 3, minLv: 28,  minFed: 4, title: "三阶 · 西极暗影（5分）",
      text: "“你既已查到天序院暗运纯脉、地府生死簿遭改……老道便直说了：不止天庭内鬼，背后还牵着「西极须弥净土」的势力，用‘认命修来世’的温柔毒药暗抽人间香火气运！”" },
    { stage: 4, minLv: 73,  minFed: 6, title: "四阶 · 碧游生变（8分）",
      text: "“既已撞破南天门，瞒也瞒不住了……当年带头假传圣旨逼炉的，正是因封神旧怨心怀不甘的三师弟「碧游尊」！而凌霄宝殿上坐着的只是具傀儡假玉帝，真昊天玉帝还在幽禁之中！”" },
    { stage: 5, minLv: 163, minFed: 8, title: "五阶 · 玉虚未死与三清重聚（10分）",
      text: "“二师兄「玉虚尊」绝未身死，只是被「碧游诛仙残阵 + 西极莲海大阵」双重困在神界虚空！只要破阵救出他、拿出西极暗抽东方祖脉的铁证，三师弟自会醒悟，三清必将重聚！”" }
  ],

  // 《五气归元轮转诀》主脉切换模式（v2.3 核心招牌玩法）
  MERIDIAN_MODES: [
    { key: "balance", label: "均衡", minLv: 1,   cultMul: 1.0, stoneCost: 0,  loadAdd: 0, desc: "五气错峰纳气，稳健低耗防炸脉" },
    { key: "火",      label: "单火", minLv: 10,  cultMul: 1.35, stoneCost: 2, loadAdd: 2, desc: "收拢四脉化单火：炼丹与火法亲和大幅提升" },
    { key: "木",      label: "单木", minLv: 10,  cultMul: 1.35, stoneCost: 2, loadAdd: 1, desc: "收拢四脉化单木：灵植生长与疗伤效率提升" },
    { key: "水",      label: "单水", minLv: 10,  cultMul: 1.35, stoneCost: 2, loadAdd: 1, desc: "收拢四脉化单水：回元与清解丹毒更快" },
    { key: "金",      label: "单金", minLv: 10,  cultMul: 1.35, stoneCost: 2, loadAdd: 2, desc: "收拢四脉化单金：破甲与炼器淬纹增强" },
    { key: "土",      label: "单土", minLv: 10,  cultMul: 1.35, stoneCost: 2, loadAdd: 0, desc: "收拢四脉化单土：炼体承压与防御显著增强" },
    { key: "all",     label: "五脉齐开", minLv: 19, cultMul: 3.0, stoneCost: 15, loadAdd: 8, desc: "五条灵根全功率暴走！修速×3，但极耗资源与肉身负荷" }
  ],

  // 具名弟子姓氏/名字池（《聚宝仙盆》式家族/宗门养成）
  DISCIPLE_SURNAMES: ["陈", "林", "王", "张", "苏", "陆", "韩", "周", "叶", "赵", "柳", "顾", "许", "沈"],
  DISCIPLE_GIVEN: ["明", "安", "青", "平", "念", "尘", "松", "羽", "澈", "宁", "禾", "锋", "岩", "汐"],
  DISCIPLE_ROLES: [
    { key: "idle",   name: "静修", desc: "自行吐纳涨境与少量香火" },
    { key: "herb",   name: "采药", desc: "每30天产出青芜草/回春花" },
    { key: "dan",    name: "司丹", desc: "每30天产药渣灰与少量丹药" },
    { key: "guard",  name: "守山", desc: "妖潮攻山减伤+提升宗门安稳" }
  ],
  AUCTION_RIVALS: ["丹霞外门执事", "黑市老鬼", "天序院采买使", "百草盟少主", "散修豪客"],

  // 拍卖会拍品池（03 号圣经：寄售高价/老君暗指捡漏/黑吃黑伏笔）
  AUCTION_LOTS: [
    { id: "lot_iron_box", name: "锈蚀青铜残片", price: 18, exposure: 12, hint: "【老君低语】别嫌丑！这是兜率宫炉纹边角，拍下道源大赚！", reward: { ess: 26, wallAdd: 12, items: { "CAO-017": 1 } }, isTrap: false },
    { id: "lot_jade_pill", name: "极品·青芜回春丹（拍）", price: 16, exposure: 10, hint: "药铺罕见无瑕丹纹，丹毒极低，适合备战交丹或自保。", reward: { items: { "DAN-001": 2 } }, isTrap: false },
    { id: "lot_old_manual", name: "残缺《控火札记》", price: 24, exposure: 15, hint: "【老君暗喜】虽残缺，但神念控火之法颇有门道！", reward: { body: { 神魂: 6 }, insight: 2 }, isTrap: false },
    { id: "lot_stealth_fu", name: "隐息遁影符×2", price: 12, exposure: -15, hint: "散场防黑吃黑必备，可压低财露盯梢。", reward: { items: { "FU-023": 2 }, exposureAdd: -18 }, isTrap: false },
    { id: "lot_core_1000", name: "千年灵兽内丹", price: 58, exposure: 22, hint: "【老君双眼放光】金丹/元婴破境极佳辅材，入炉可引丹雷！", reward: { items: { "CORE-1000": 1 } }, isTrap: false }
  ],

  // 吞火进化主修：《太清融焰诀》→《太清炉天混沌经》（06 号圣经）
  EVOLVE_STAGES: [
    { minFlames: 0, name: "《太清融焰诀·残》", grade: "凡品", conv: 0.72, desc: "未融奇焰，仅能催动凡火。" },
    { minFlames: 1, name: "《太清融焰诀·灵焰》", grade: "灵品", conv: 0.88, desc: "吞入首道奇焰，丹火提纯。" },
    { minFlames: 2, name: "《太清融焰诀·玄交》", grade: "玄品", conv: 1.08, desc: "解锁战斗杀招【八卦融火印·双色】！" },
    { minFlames: 3, name: "《太清融焰诀·地焚》", grade: "地品", conv: 1.26, desc: "三火交织，反哺肉身防爆体。" },
    { minFlames: 5, name: "《太清融焰诀·天炉》", grade: "天品", conv: 1.45, desc: "五火归心，大幅压制丹雷与业火。" },
    { minFlames: 7, name: "《太清炉天混沌经》", grade: "仙/神品", conv: 1.72, desc: "万火臣服，重塑天道根基！" }
  ],

  // 丹师公会 1–9 品认证（人界一~九品，仙界/神界按界域切仙玉/神晶，尊称仅作荣誉号）
  ALCHEMIST_RANKS: [
    { rank: 1, name: "一品丹师", minLv: 5,   cur: "灵石", spiritReq: 30,          stonesFee: 60,      rep: 15,  danWenReq: 0,  reqText: "购10份官方材实考（≥20%成丹或出中品）", desc: "解锁药铺 95 折，稳出一品灵丹。" },
    { rank: 2, name: "二品丹师", minLv: 12,  cur: "灵石", spiritReq: 120,         stonesFee: 450,     rep: 30,  danWenReq: 0,  reqText: "筑基且购10份官材实考",                  desc: "可赴百草评鉴会，丹毒 -10%。" },
    { rank: 3, name: "三品丹师", minLv: 22,  cur: "灵石", spiritReq: 520,         stonesFee: 3200,    rep: 55,  danWenReq: 0,  reqText: "金丹且购10份官材实考",                  desc: "拍卖寄售溢价 +15%。" },
    { rank: 4, name: "四品丹师", minLv: 31,  cur: "灵石", spiritReq: 2400,        stonesFee: 22000,   rep: 90,  danWenReq: 0,  reqText: "须已融炼 ≥1 道奇焰",                    desc: "名动一域，每次炼丹额外成丹 +1。" },
    { rank: 5, name: "五品丹师", minLv: 40,  cur: "灵石", spiritReq: 10500,       stonesFee: 150000,  rep: 140, danWenReq: 1,  reqText: "化凡悟道 + 万卷碑刻丹文 ≥1 篇",         desc: "药铺采购 88 折，可受丹尊尊称。" },
    { rank: 6, name: "六品丹师", minLv: 50,  cur: "灵石", spiritReq: 95000,       stonesFee: 1200000, rep: 220, danWenReq: 3,  reqText: "上域宗师 + 万卷碑丹文 ≥3 篇",           desc: "丹雷淬壁效果 +30%。" },
    { rank: 7, name: "七品丹师", minLv: 60,  cur: "灵石", spiritReq: 420000,      stonesFee: 8000000, rep: 340, danWenReq: 5,  reqText: "合体且万卷碑丹文 ≥5 篇",                desc: "可稳炼七品合体灵丹。" },
    { rank: 8, name: "八品丹师", minLv: 68,  cur: "灵石", spiritReq: 1800000,     stonesFee: 50000000,rep: 520, danWenReq: 8,  reqText: "大乘且万卷碑丹文 ≥8 篇",                desc: "人界圣地供奉，极品成丹率大幅提升。" },
    { rank: 9, name: "九品丹师", minLv: 75,  cur: "灵石", spiritReq: 6500000,     stonesFee: 200000000,rep:880, danWenReq: 12, reqText: "渡劫且万卷碑丹文 ≥12 篇",               desc: "人界丹道绝巅，可炼九品渡劫丹！" }
  ],

  // 限级历练秘境谷（严格门禁，超阶禁入）
  SECRET_VALLEYS: [
    { id: "v_baicao",   name: "百草幽谷", minLv: 1,   maxLv: 9,   costStones: 5,    coreDrop: "CORE-10",    herbDrop: "CAO-002",   desc: "仅限炼气 1–9 层进入。产百年青芜草与十年兽核。" },
    { id: "v_yundan",   name: "陨丹古墟", minLv: 10,  maxLv: 18,  costStones: 14,   coreDrop: "CORE-100",   herbDrop: "CAO-017",   desc: "仅限筑基 10–18 层进入。古代废丹堆与百年内丹宝库！" },
    { id: "v_leiyuan",  name: "雷渊秘境", minLv: 19,  maxLv: 27,  costStones: 28,   coreDrop: "CORE-1000",  herbDrop: "CAO-018",   desc: "仅限金丹 19–27 层进入。产雷击木与千年雷兽内丹！" },
    { id: "v_xianzhong",name: "仙冢秘境", minLv: 28,  maxLv: 45,  costStones: 55,   coreDrop: "CORE-1000",  herbDrop: "CAO-025",   desc: "仅限元婴~化神 28–45 层进入。上古飞升失败者遗宝。" },
    { id: "v_xingyun",  name: "星陨神墟", minLv: 46,  maxLv: 81,  costStones: 160,  coreDrop: "CORE-10000", herbDrop: "CAO-057",   desc: "仅限人界上域 46–81 层进入。产万年妖兽内丹与渡劫材料！" },
    { id: "v_shenmu",   name: "荒古神墓", minLv: 190, maxLv: 243, costStones: 1200, coreDrop: "CORE-10000", herbDrop: "MYTH-HZL",  desc: "仅限神君~创世神进入。隐藏黄中李与打神鞭线索！" }
  ],

  // 地火炼气塔（9 层，越深灵气越浓但硬验炼体与神念！06 号圣经）
  PAGODA_FLOORS: [
    { floor: 1, name: "一层·微温地脉", bodyReq: 18,  spiritReq: 15,  expBonus: 120,   essGain: 8 },
    { floor: 2, name: "二层·青焰室",   bodyReq: 30,  spiritReq: 25,  expBonus: 260,   essGain: 14 },
    { floor: 3, name: "三层·赤火穴",   bodyReq: 50,  spiritReq: 42,  expBonus: 580,   essGain: 22 },
    { floor: 4, name: "四层·焚脉台",   bodyReq: 75,  spiritReq: 62,  expBonus: 1200,  essGain: 34 },
    { floor: 5, name: "五层·紫炎渊",   bodyReq: 110, spiritReq: 90,  expBonus: 2600,  essGain: 52 },
    { floor: 6, name: "六层·心火幻境", bodyReq: 155, spiritReq: 130, expBonus: 5800,  essGain: 80 },
    { floor: 7, name: "七层·地心熔炉", bodyReq: 220, spiritReq: 180, expBonus: 12500, essGain: 120 },
    { floor: 8, name: "八层·古焰残池", bodyReq: 320, spiritReq: 260, expBonus: 28000, essGain: 190 },
    { floor: 9, name: "九层·太清火眼", bodyReq: 460, spiritReq: 380, expBonus: 68000, essGain: 300 }
  ],

  // 强榜挑战名单（06 号圣经：冲榜拿炼气塔配额与贡献）
  ARENA_RANKINGS: [
    { rank: 50, name: "外院·周衍",   lv: 6,  rewardStones: 20,  rewardIncense: 20,  desc: "昔日踹你下高台的外院天骄。" },
    { rank: 20, name: "丹霞·柳如烟", lv: 18, rewardStones: 60,  rewardIncense: 40,  desc: "丹霞谷内门新星。" },
    { rank: 10, name: "天序·执锋",   lv: 34, rewardStones: 160, rewardIncense: 90,  desc: "天序城精锐剑修。" },
    { rank: 3,  name: "上域·海锋子", lv: 58, rewardStones: 480, rewardIncense: 220, desc: "人界上域浮光海年轻一代魁首。" },
    { rank: 1,  name: "仙盟·凌霄子", lv: 112,rewardStones: 1800,rewardIncense: 600, desc: "玄仙级绝世榜首！" }
  ],

  // 宗门职位阶梯与分红比例（03 号圣经）
  SECT_ROLES: [
    { key: "zayi",   name: "杂役/学徒", share: "基础100%", minIncense: 0,    desc: "扫灰种田，不看灵根皆可晋升。" },
    { key: "waimen", name: "外门弟子",  share: "月俸×1",   minIncense: 30,   desc: "巡山跑腿、初阶丹符制作。" },
    { key: "neimen", name: "内门弟子",  share: "月俸×2",   minIncense: 100,  desc: "领队历练秘境谷。" },
    { key: "zhuan",  name: "真传弟子",  share: "灵脉+2%",  minIncense: 260,  desc: "享公共灵脉加成与师承绝学。" },
    { key: "zhanglao",name:"堂主/长老", share: "堂口5-10%",minIncense: 600,  desc: "分管丹/器/田/外事/刑律。" },
    { key: "taishang",name:"太上长老",  share: "总储15%+否决权", minIncense: 1500, desc: "护山危机出手，重大决议一票否决！" },
    { key: "zhangmen",name:"掌门/宗主", share: "掌总账与道统",   minIncense: 3000, desc: "开派主宰，统率万炉三界分号。" }
  ],

  // 化凡悟道可选意境（05 号圣经：破化神必考！意境 = 精神攻击！）
  HUAFAN_DOMAINS: [
    { key: "life",  name: "生之意境", role: "悬壶济世", desc: "悟自凡间医馆救死扶伤：团队回春+20%，削弱敌方回血，丹药极品率UP！" },
    { key: "flame", name: "炉火焚念", role: "凡间铁匠", desc: "悟自日夜锤炼凡铁护村：火焰/融火伤害+25%，灼烧敌人神魂！" },
    { key: "pierce",name: "惊神破妄", role: "孤灯雕木", desc: "悟自看透世间生老病死：精神攻击无视护甲+30%，极易打断敌方蓄力！" }
  ],

  // 历法格式化（需求 13：绝不用“旬”，统一按天/年显示）
  fmtTime(totalDays) {
    const d = Math.max(0, Math.floor(totalDays || 0));
    const y = Math.floor(d / 120);
    const rem = d % 120;
    return y > 0 ? `${y} 年 ${rem} 天` : `${rem} 天`;
  },

  // v5.0 优雅大数格式化（万 / 亿 / 兆）
  fmtNum(n) {
    const v = Number(n) || 0;
    const abs = Math.abs(v);
    if (abs >= 1e12) return (v / 1e12).toFixed(2) + "兆";
    if (abs >= 1e8) return (v / 1e8).toFixed(2) + "亿";
    if (abs >= 1e4) return (v / 1e4).toFixed(abs >= 1e6 ? 1 : 2) + "万";
    return String(Math.round(v));
  },

  // 境界索引 R（0=凡人，1..27=炼气..创世神）
  getRealmIndex(lv) {
    if (lv <= 0) return 0;
    return Math.min(27, Math.floor((lv - 1) / 9) + 1);
  },

  // 精力池上限（随三界 27 境动态扩容，对齐 PRD 01）
  getApMax(lv) {
    const r = this.getRealmIndex(lv);
    const table = [
      100, // 凡人
      120, 160, 220, 300,                                // 人界下域 1..4
      400, 520, 650, 800, 960,                           // 人界上域 5..9
      1150, 1350, 1600, 1900, 2250, 2650, 3100, 3600, 4200, // 仙界 10..18
      5000, 5900, 6900, 8000, 9200, 10500, 12000, 14000, 16500 // 神界 19..27
    ];
    return table[Math.min(27, r)] || 120;
  },

  // 多档闭关时间尺度（匹配修仙境界）
  getSeclusionModes(lv) {
    const r = this.getRealmIndex(lv);
    if (r <= 1) return [{ days: 10, label: "10 天", note: "日常调息" }, { days: 30, label: "30 天（1季）", note: "小幅闭关" }];
    if (r === 2) return [{ days: 10, label: "10 天", note: "日常调息" }, { days: 30, label: "1 季（30天）", note: "筑基静修" }, { days: 120, label: "1 年", note: "稳固真元" }];
    if (r === 3) return [{ days: 30, label: "1 季", note: "养丹" }, { days: 120, label: "1 年", note: "金丹闭关" }, { days: 360, label: "3 年", note: "长闭悟火" }];
    if (r <= 5) return [{ days: 120, label: "1 年", note: "稳固元婴" }, { days: 360, label: "3 年", note: "深入闭关" }, { days: 600, label: "5 年", note: "破关蓄势" }];
    if (r <= 9) return [{ days: 360, label: "3 年", note: "上域小关" }, { days: 1200, label: "10 年", note: "参悟法则" }, { days: 3600, label: "30 年", note: "冲击大境" }];
    if (r <= 18) return [{ days: 2400, label: "20 年", note: "仙府静修" }, { days: 12000, label: "100 年", note: "百年闭关" }, { days: 60000, label: "500 年", note: "弹指一挥" }];
    return [{ days: 36000, label: "300 年", note: "神国吐纳" }, { days: 120000, label: "1000 年", note: "千载苦修" }, { days: 1200000, label: "1 万年", note: "沧海桑田" }];
  },

  // 大境界压制系数（仅按大境界差 gap = actorR - targetR 计算！）
  getRealmGapMul(actorLv, targetLv) {
    const gap = this.getRealmIndex(actorLv) - this.getRealmIndex(targetLv);
    if (gap >= 2) return { gap, atkMul: 2.50, dmgTakenMul: 0.25, label: "碾压" };
    if (gap === 1) return { gap, atkMul: 1.45, dmgTakenMul: 0.65, label: "压制" };
    if (gap === 0) return { gap, atkMul: 1.00, dmgTakenMul: 1.00, label: "" };
    if (gap === -1) return { gap, atkMul: 0.65, dmgTakenMul: 1.35, label: "越阶" };
    return { gap, atkMul: 0.40, dmgTakenMul: 1.80, label: "天堑" };
  },

  // v6.0 唯一基准表：realmStartA[1..27]（三界 27 境 × 9 层 = 243 级，经 Node 实测零倒挂、JS 安全整数）
  _A_TABLE: (function () {
    const leapArr = [
      1.0, // 占位 0
      2.40, 2.40, 2.35, 2.30,                // 人界下域 1..4 破向下一境
      1.95, 1.90, 1.90, 1.90, 2.30,          // 人界上域 5..9（渡劫→人仙 ×2.30）
      1.45, 1.45, 1.45, 1.45, 1.45, 1.45, 1.45, 1.45, 2.00, // 仙界 10..18（仙尊→神将 ×2.00）
      1.35, 1.35, 1.35, 1.35, 1.35, 1.35, 1.35, 1.35, 1.00  // 神界 19..27
    ];
    const rStart = [6, 10];
    for (let r = 1; r < 27; r++) {
      rStart[r + 1] = rStart[r] * Math.pow(1.075, 8) * leapArr[r];
    }
    const aTable = [6];
    let prev = 6;
    for (let lv = 1; lv <= 243; lv++) {
      const r = Math.min(27, Math.floor((lv - 1) / 9) + 1);
      const k = (lv - 1) % 9;
      const val = Math.max(prev + 1, Math.round(rStart[r] * Math.pow(1.075, k)));
      aTable[lv] = val;
      prev = val;
    }
    const expTable = [60];
    let prevExp = 60;
    for (let lv = 1; lv <= 243; lv++) {
      const r = Math.min(27, Math.floor((lv - 1) / 9) + 1);
      const k = (lv - 1) % 9;
      const cultBase = Math.max(20, Math.round(aTable[lv] * 4));
      const baseClicks = r <= 9 ? 6 : (r <= 18 ? 8 : 10);
      const rawExp = Math.round(cultBase * baseClicks * (k === 8 ? 1.25 : 1.0));
      const exp = lv >= 243 ? 0 : Math.max(prevExp + 1, rawExp);
      expTable[lv] = exp;
      if (exp > 0) prevExp = exp;
    }
    return { rStart, aTable, expTable };
  })(),

  // 按 Lv0–243 计算同级唯一基准值 A(L)（严格递增、零倒挂、全程 JS 安全整数）
  getA(lv) {
    const i = Math.max(0, Math.min(243, Math.floor(lv || 0)));
    return this._A_TABLE.aTable[i];
  },

  // 本境修炼基准产出 cultBase(lv)
  getCultBase(lv) {
    if (lv <= 0) return 20;
    return Math.max(20, Math.round(this.getA(lv) * 4));
  },

  // 裸修目标点击次数（k=0..8，第 9 层大圆满冲关 ×1.25）
  getTargetClicks(r, k) {
    const base = r <= 9 ? 6 : (r <= 18 ? 8 : 10);
    return +(base * (k === 8 || k === 9 ? 1.25 : 1.0)).toFixed(1);
  },

  // E(L): 从 Lv 升至 Lv+1 所需修为（严格递增、零倒挂！）
  getExpNext(lv) {
    const i = Math.max(0, Math.min(243, Math.floor(lv || 0)));
    return this._A_TABLE.expTable[i];
  },

  SEASONS: [
    { key: "spring", name: "春生", cls: "",       farmMul: 1.2,  alchemyMul: 1.0,  bodyMul: 1.0,  exploreMul: 1.0,  desc: "灵田与木水功法效率提升，宜播种与疗养" },
    { key: "summer", name: "夏炎", cls: "summer", farmMul: 0.95, alchemyMul: 1.2,  bodyMul: 1.0,  exploreMul: 1.0,  desc: "丹火与器炉效率提升，浊气与水耗略增" },
    { key: "autumn", name: "秋收", cls: "autumn", farmMul: 1.15, alchemyMul: 1.0,  bodyMul: 1.0,  exploreMul: 1.2,  desc: "采药、收获与历练机缘提升，宜囤积" },
    { key: "winter", name: "冬藏", cls: "winter", farmMul: 0.85, alchemyMul: 0.95, bodyMul: 1.25, exploreMul: 0.9,  desc: "淬体、温炉与闭关效率提升，地脉宜休养" }
  ],

  ROOT_TIERS: [
    { key: "tian",       name: "纯脉·天品", common: "天灵根",   eff: 1.80, weight: 1,  purity: 0.95, conflict: 1.0,  desc: "单属性极纯，宗门抢人亦树大招风" },
    { key: "shang",      name: "纯脉",      common: "单灵根",   eff: 1.40, weight: 6,  purity: 0.82, conflict: 1.0,  desc: "单属性纯中高，顺修稳健" },
    { key: "zhongshang", name: "双脉",      common: "双灵根",   eff: 1.12, weight: 14, purity: 0.72, conflict: 0.90, desc: "两属性并行，若相克需调和" },
    { key: "zhong",      name: "三脉",      common: "三灵根",   eff: 0.95, weight: 22, purity: 0.62, conflict: 0.90, desc: "修士主流，平衡中庸" },
    { key: "xia",        name: "驳脉·杂脉", common: "五行杂灵根", eff: 0.75, weight: 32, purity: 0.45, conflict: 0.80, desc: "世人斥为废籍，炉修/逆序/资源流可翻盘" },
    { key: "yi",         name: "异脉",      common: "变异灵根", eff: 1.25, weight: 8,  purity: 0.78, conflict: 1.0,  desc: "雷/冰/风/毒/暗，功法贵而战力强" },
    { key: "wu",         name: "无脉",      common: "无灵根",   eff: 0.70, weight: 17, purity: 0.35, conflict: 1.0,  desc: "走百艺/体修旁路，靠药浴灵食逆袭" }
  ],

  ROOT_ELEMENTS: ["金", "木", "水", "火", "土"],
  MUTANT_ELEMENTS: ["雷", "冰", "风", "毒", "暗"],

  CAPACITIES: [
    { key: "small", name: "小", mul: 0.8, cap: 48, weight: 25 },
    { key: "mid",   name: "中", mul: 1.0, cap: 60, weight: 50 },
    { key: "large", name: "大", mul: 1.3, cap: 78, weight: 20 },
    { key: "sea",   name: "海", mul: 1.6, cap: 96, weight: 5 }
  ],

  CONSTITUTIONS: [
    { key: "thick_wall",   name: "厚壁体", rarity: "常见", bodyMod: { 筋骨: 1 }, desc: "筋骨+1格，外防韧性+10%" },
    { key: "open_vein",    name: "通脉体", rarity: "常见", bodyMod: { 经脉: 1 }, desc: "经脉+1格，负荷回落+20%" },
    { key: "wide_dantian", name: "阔膛体", rarity: "常见", bodyMod: { 丹田: 1 }, desc: "丹田+1格，安全承载+10%" },
    { key: "clear_mind",   name: "明镜心", rarity: "少见", bodyMod: { 神魂: 1 }, desc: "神魂+1格，心魔抗性+20%" },
    { key: "spirit_nose",  name: "灵嗅",   rarity: "少见", bodyMod: {},          desc: "辨药寻材敏锐，奇遇与灵田收益+10%" },
    { key: "twin_vein",    name: "双生脉", rarity: "稀有", bodyMod: { 经脉: 1 }, desc: "经脉容量+1，杂脉内耗减轻" },
    { key: "mortal_bone",  name: "凡骨",   rarity: "常见", bodyMod: {}, lifeMul: 1.1, desc: "耐磨损，凡人寿元+10%、炼体省力" }
  ],

  ORIGINS: [
    { key: "farmer",       name: "边地药农",     skill: "辨草/灵植",   items: { "CAO-001": 3, "CAO-075": 1 }, stones: 6,  dao: { 护: 1, 问: 0, 容: 0 }, heirloom: "祖传药锄" },
    { key: "shopkeeper",   name: "杂货铺学徒",   skill: "算账/修补",   items: { "CAO-001": 2 },               stones: 10, dao: { 护: 0, 问: 1, 容: 0 }, heirloom: "旧物箱" },
    { key: "hunter",       name: "荒野猎户",     skill: "追踪/狩猎",   items: { "CAI-001": 2 },               stones: 7,  dao: { 护: 1, 问: 0, 容: 0 }, heirloom: "断弦猎弓" },
    { key: "boatman",      name: "码头船工",     skill: "水性/人脉",   items: { "CAO-003": 2 },               stones: 9,  dao: { 护: 0, 问: 0, 容: 1 }, heirloom: "系舟铜铃" },
    { key: "apothecary",   name: "药铺丹徒",     skill: "火候/辨丹",   items: { "DAN-001": 1, "HUI-01": 1 },  stones: 8,  dao: { 护: 0, 问: 1, 容: 0 }, heirloom: "丹方残页" },
    { key: "smith",        name: "器匠学徒",     skill: "锻打/器纹",   items: { "CAI-001": 3 },               stones: 8,  dao: { 护: 1, 问: 0, 容: 0 }, heirloom: "刻纹旧锤" },
    { key: "fallen_clan",  name: "破落世家旁支", skill: "礼法/典籍",   items: { "FU-001": 2 },                stones: 12, dao: { 护: 0, 问: 1, 容: 0 }, heirloom: "残缺族谱" },
    { key: "dustfolk",     name: "清尘人后裔",   skill: "韧性/香火",   items: { "SHI-01": 2 },                stones: 5,  dao: { 护: 0, 问: 0, 容: 1 }, heirloom: "半炷人间香" },
    { key: "rogue_orphan", name: "散修遗孤",     skill: "求生/辨险",   items: { "DAN-005": 1 },               stones: 9,  dao: { 护: 0, 问: 1, 容: 0 }, heirloom: "半枚玉简" },
    { key: "keeper",       name: "守灵人后代",   skill: "灵祠/灵纹",   items: { "FU-023": 1, "CAO-073": 1 },  stones: 6,  dao: { 护: 1, 问: 0, 容: 0 }, heirloom: "赤檀拓片" }
  ],

  HOOKS: [
    { key: "guide",     name: "引路人", desc: "一位过路老散修教你三段吐纳，并留下一枚破损玉简。" },
    { key: "crisis",    name: "危机",   desc: "蚀雾逼近山门，税吏又催灵税——你必须在数日内学会自保。" },
    { key: "encounter", name: "奇遇",   desc: "雨夜你在废器堆里摸到一枚滚烫残印，暂时无法催动。" },
    { key: "legacy",    name: "传承",   desc: "祖辈留下一口哑巴小炉与半页旧账，刻着极古的八道封纹。" }
  ],

  // 逐步解锁规则（全 20 项首页入口严格循序开放，绝不能上来全开！）
  UNLOCK_RULES: [
    { key: "herb",      name: "采药",     hint: "开局可用" },
    { key: "rest",      name: "休整",     hint: "开局可用" },
    { key: "quests",    name: "任务中心", hint: "开局可用" },
    { key: "bag",       name: "储物袋",   hint: "开局可用" },
    { key: "market",    name: "云梦坊市", hint: "开局可用（仅售当前境界品阶）" },
    { key: "npcs",      name: "人物志",   hint: "开局可用（仅展示已踏入界域且结识之角色）" },
    { key: "catalog",   name: "百艺图鉴", hint: "开局可用（随等级激活万宝谱）" },
    { key: "map",       name: "三界舆图", hint: "开局可用（未知界域暂隐藏）" },
    { key: "cultivate", name: "吐纳修炼", hint: "完成第1章第1幕《雨夜青云宗》（行动2次）解锁" },
    { key: "explore",   name: "历练战斗", hint: "完成第1章《坠崖拾炉与偷丹激活》解锁" },
    { key: "furnace",   name: "百炼炉台", hint: "完成第1章怒摔割手激活后解锁" },
    { key: "garden",    name: "墙角药圃", hint: "完成第1章怒摔割手激活后解锁" },
    { key: "gear",      name: "心法法宝", hint: "获得第2部功法或第1件法宝后解锁" },
    { key: "party",     name: "众灵道侣", hint: "第2章结识苏青梧等同伴后解锁" },
    { key: "valley",    name: "秘境谷",   hint: "晋升 Lv2 或进入第2章后解锁" },
    { key: "pets",      name: "灵宠进化", hint: "收服第一只灵宠后解锁" },
    { key: "alchemy",   name: "丹印炼丹", hint: "第3章《清序使上山》前后开启" },
    { key: "forge",     name: "炉铸炼器", hint: "第3章开器坊后解锁" },
    { key: "body",      name: "淬体炼体", hint: "第4章《废弃灵祠》悟《百炼锻骨篇》解锁" },
    { key: "estate",    name: "洞府道场", hint: "第6章《丹霞百草》获歇云小院解锁" },
    { key: "guild",     name: "丹师公会", hint: "第6章或筑基(Lv11)后解锁" },
    { key: "auction",   name: "坊市拍卖", hint: "第6章或筑基(Lv11)后解锁" },
    { key: "pagoda",    name: "炼气塔",   hint: "第8章或 Lv15 后解锁" },
    { key: "arena",     name: "强榜擂台", hint: "第8章或 Lv15 后解锁" },
    { key: "sect",      name: "万炉宗",   hint: "第15章旧鲸坞开山立宗后解锁" },
    { key: "diplomacy", name: "宗门外交", hint: "第15章开山立万炉宗后解锁" }
  ],

  FURNACE_TIERS: [
    { key: "fan",  name: "凡炉",      maxPillTier: 3, maxWall: 100, warmGain: 30, slotBase: 1, shieldMul: 3,  shelter: "3人/暖屋",   unlockLv: 1 },
    { key: "ling", name: "灵炉",      maxPillTier: 6, maxWall: 150, warmGain: 45, slotBase: 3, shieldMul: 7,  shelter: "8人/小院级", unlockLv: 31 },
    { key: "xuan", name: "玄炉",      maxPillTier: 8, maxWall: 220, warmGain: 60, slotBase: 4, shieldMul: 10, shelter: "20人/洞府级", unlockLv: 61 },
    { key: "tian", name: "天炉·归元", maxPillTier: 9, maxWall: 300, warmGain: 80, slotBase: 5, shieldMul: 14, shelter: "随身洞府",   unlockLv: 141 }
  ],

  EIGHT_SEALS: [
    { key: "dan",  char: "丹", name: "丹印·百炼", short: "炼丹必极", unlockCh: 1,  desc: "有方有料且丹品≤炉阶时成丹100%、必出当前材料可达极品，不出废丹。" },
    { key: "tian", char: "田", name: "田印·回元", short: "炉灰肥田", unlockCh: 1,  desc: "丹渣/炉灰/矿渣腐熟为回元灰，撒入药圃早熟20天且产量+1。" },
    { key: "hu",   char: "护", name: "护印·三足", short: "三足炉天", unlockCh: 5,  desc: "三足为阵，炉盖为盾，炉灰为障。消耗炉火与炉壁耐久提供团队护罩。" },
    { key: "lu",   char: "录", name: "录印·照影", short: "炉录招式", unlockCh: 2,  desc: "以残韵为墨记录敌人招式并重铸反击，每场每个记录招式限用1次。" },
    { key: "jie",  char: "解", name: "解印·归墟", short: "炉解万物", unlockCh: 1,  desc: "拆解废器/残符/蚀雾/残韵，回收<100%投入为道源与回元灰。" },
    { key: "luo",  char: "庐", name: "庐印·炉中", short: "炉中成庐", unlockCh: 3,  desc: "炉内自成暖屋与洞府空间，随炉阶扩容，危急时收容活人避难。" },
    { key: "zhen", char: "镇", name: "镇印·界钉", short: "镇界封蚀", unlockCh: 14, desc: "与界钉、旧炉锤及四灵共鸣，镇住界缝与蚀潮，拆分升仙台总阀。" },
    { key: "gui",  char: "归", name: "归印·共炉", short: "万炉同燃", unlockCh: 23, desc: "真结局分火万家，把母炉火种投向三界地脉，点燃千万座小炉。" }
  ],

  SECT_TIERS: [
    { key: "hut",      name: "炉庐（雏形）",     minLv: 11, members: 6,     veinSupply: 60,   wall: 200,  netRef: 17 },
    { key: "small",    name: "小宗",             minLv: 55, members: 30,    veinSupply: 200,  wall: 1200, netRef: 150 },
    { key: "mountain", name: "山门",             minLv: 70, members: 150,   veinSupply: 700,  wall: 2000, netRef: 600 },
    { key: "great",    name: "大宗（三界分号）", minLv: 73, members: 1200,  veinSupply: 3000, wall: 3000, netRef: 2500 },
    { key: "alliance", name: "圣地 · 万炉盟",    minLv: 190, members: 10000, veinSupply: 8000, wall: 9999, netRef: 6000 }
  ],

  // 三界一墟 17 处主要地点
  LOCATIONS: [
    { id: "qingwu",    name: "青云宗 · 山门",     realm: "人界", cls: "",               qi: 0.85, danger: 1, x: 14, y: 74, unlockCh: 1,  desc: "没落小宗青云宗，代掌门柳阿婆收留杂役的避风港。丹炉殿里曾扔着那口没人要的破炉。" },
    { id: "qixia",     name: "栖霞山灵祠",        realm: "人界", cls: "",               qi: 1.0,  danger: 2, x: 24, y: 58, unlockCh: 4,  desc: "前山蚀雾弥漫，深处有被凿去名字的第107号灵祠地宫与共炉壁画。" },
    { id: "danxia",    name: "丹霞城 · 歇云小院", realm: "人界", cls: "",               qi: 1.2,  danger: 2, x: 35, y: 76, unlockCh: 6,  desc: "九州丹修重镇，百草评鉴会与一秤斋所在。歇云小院是你的第一座洞府。" },
    { id: "dihuo",     name: "地火窟",            realm: "人界", cls: "",               qi: 1.35, danger: 3, x: 44, y: 60, unlockCh: 7,  desc: "丹霞谷地火脉深处，藏着赤铜焰、古丹庭壁画与九转丹灵小满。" },
    { id: "huanggu",   name: "荒骨原 · 契坛",     realm: "人界", cls: "",               qi: 1.15, danger: 3, x: 26, y: 40, unlockCh: 8,  desc: "白牙部祖地，雷暴夜诞紫电炎，契坛镇着荒兽吞月犴。" },
    { id: "qizhong",   name: "天工器冢",          realm: "人界", cls: "",               qi: 1.25, danger: 3, x: 40, y: 38, unlockCh: 9,  desc: "天工阁废弃器冢，蒙眼器修谢观澜在此守着残尺与八封炉图。" },
    { id: "tianxu",    name: "天序城 · 升仙台",   realm: "人界", cls: "",               qi: 1.5,  danger: 4, x: 52, y: 50, unlockCh: 10, desc: "天序院中枢。纯脉筛检与抽灵升仙台高耸入云，蚀渣排向归墟。" },
    { id: "lingdu",    name: "玄溟上都 · 旧鲸坞", realm: "人界", cls: "realm-spirit",   qi: 2.0,  danger: 3, x: 60, y: 26, unlockCh: 11, desc: "人界上域浮岛海港，第15章在此旧鲸坞开山立「百炉宗」。" },
    { id: "fuguang",   name: "浮光海 · 鲸落",     realm: "人界", cls: "realm-spirit",   qi: 2.3,  danger: 3, x: 48, y: 18, unlockCh: 12, desc: "海眼寒泉生寒溟焰，第二灵浮光沉睡于此。" },
    { id: "wanqi",     name: "万契林",            realm: "人界", cls: "realm-spirit",   qi: 2.4,  danger: 4, x: 70, y: 18, unlockCh: 13, desc: "万兽契修圣地，猎契与护灵两派对峙，祖树契坛连接炼虚道试。" },
    { id: "cange",     name: "天工残阁",          realm: "人界", cls: "realm-spirit",   qi: 2.2,  danger: 4, x: 62, y: 42, unlockCh: 14, desc: "漂浮于旧界壁残骸的古阁，藏《八封炉图》全卷与界钉图纸。" },
    { id: "shenhuang", name: "神荒古战场",        realm: "人界", cls: "realm-spirit",   qi: 3.0,  danger: 4, x: 78, y: 34, unlockCh: 16, desc: "上域界压沉重古战场，父亲李拙隐居界缝废炉堆；南麓隐有朱明残巢。" },
    { id: "shouling",  name: "守灵原 · 界缝",     realm: "人界", cls: "realm-spirit",   qi: 3.2,  danger: 5, x: 86, y: 48, unlockCh: 17, desc: "第三灵磐岳与蚀化檀母之地；底层界缝是父亲李拙守炉之所。" },
    { id: "tiangong",  name: "衡光天宫 · 主枢",   realm: "人界", cls: "realm-spirit",   qi: 3.5,  danger: 5, x: 75, y: 58, unlockCh: 19, desc: "上域天序主枢，重铸界钉、逆闯南天界门飞升仙界之前最后一关。" },
    { id: "taichu",    name: "太初仙域 · 清尘巷", realm: "仙界", cls: "realm-immortal", qi: 4.5,  danger: 5, x: 86, y: 20, unlockCh: 21, desc: "仙庭底层清尘巷，凡尘香火抗衡纯度天劫。" },
    { id: "wanludian", name: "万炉殿",            realm: "仙界", cls: "realm-immortal", qi: 4.8,  danger: 5, x: 91, y: 60, unlockCh: 22, desc: "仙庭以炼界炉抽灵之地；顶层隐有日炉残室（太阳真火）。" },
    { id: "youming",   name: "幽冥地府 · 忘川",   realm: "人界", cls: "realm-ruin",     qi: 2.0,  danger: 4, x: 54, y: 36, unlockCh: 17, desc: "鬼门关、黑白无常、崔判官生死簿所在，渡劫散仙与救魂暗线。" },
    { id: "wuzhuang",  name: "五庄观 · 人参果园", realm: "仙界", cls: "realm-immortal", qi: 4.2,  danger: 4, x: 78, y: 12, unlockCh: 25, desc: "镇元子隐世道场，以太清净蚀灰救活果树获赠草还丹。" },
    { id: "yaochi",    name: "瑶池 · 蟠桃园",     realm: "仙界", cls: "realm-immortal", qi: 4.6,  danger: 4, x: 92, y: 12, unlockCh: 26, desc: "西王母仙园，三/六/九千年蟠桃助重塑老君仙尊躯体。" },
    { id: "shenyu",    name: "诸天神域 · 神墓",   realm: "神界", cls: "realm-god",      qi: 5.5,  danger: 5, x: 92, y: 42, unlockCh: 31, desc: "归灵古神族与荒古神墓所在，香火凝神国直逼假天庭！" },
    { id: "huitian",   name: "假天庭 · 裂口",   realm: "神界", cls: "realm-god",      qi: 6.2,  danger: 5, x: 94, y: 74, unlockCh: 35, desc: "万古幕后黑手碧游尊盘踞之地，补全《炉谱》终战舞台！" },
    { id: "guixu",     name: "归墟炉心",          realm: "归墟", cls: "realm-ruin",     qi: 0.7,  danger: 5, x: 82, y: 78, unlockCh: 23, desc: "废灵与蚀海汇聚之地，第四灵墟莲归位、八印全亮之所；炉解收益+50%。" }
  ],

  FACILITIES: [
    { key: "array",    name: "聚灵阵",   maxLv: 3, unlockCh: 6, costBase: 25, desc: "采集地脉补给入公共储备。过采(>80%)会导致地脉疲劳！" },
    { key: "farm",     name: "灵田",     maxLv: 3, unlockCh: 6, costBase: 18, desc: "大面积种植青芜草、回春花、灵谷，接入回元灰增产。" },
    { key: "alchemy",  name: "丹房",     maxLv: 3, unlockCh: 6, costBase: 22, desc: "配合丹印稳定出极品丹与丹渣（回元灰原料）。" },
    { key: "forge",    name: "器坊",     maxLv: 3, unlockCh: 3, costBase: 28, desc: "锻打炉材、炉铸法宝、协助精修炉壁裂纹。" },
    { key: "talisman", name: "符室",     maxLv: 3, unlockCh: 9, costBase: 24, desc: "绘制引火/封蚀/金刚等灵符，符灰可入炉解。" },
    { key: "body",     name: "淬体室",   maxLv: 3, unlockCh: 4, costBase: 20, desc: "炼体加厚人身“炉壁”，负荷回落-50%，防虚不受补。" },
    { key: "pet",      name: "育灵室",   maxLv: 3, unlockCh: 8, costBase: 20, desc: "温养阿团、栗子等灵宠，提升产出与心情。" },
    { key: "kitchen",  name: "厨房茶席", maxLv: 3, unlockCh: 6, costBase: 15, desc: "烹制灵食与赤檀灵茶，用于夜话、清丹毒与稳道心。" },
    { key: "ledger",   name: "天衡台",   maxLv: 3, unlockCh: 6, costBase: 16, desc: "监控地脉健康、储备、浊气与炉壁状态。" }
  ],

  // 墙角药圃作物（核心速种表，engine 额外支持播种任意 BMYL.Catalog.items 中 cat==="herb" 的全部 86 种灵草！）
  GARDEN_CROPS: [
    { id: "CAO-001", name: "青芜草", growDays: 40, baseYield: 3, desc: "耐活易种，回春丹主材。" },
    { id: "CAO-002", name: "回春花", growDays: 50, baseYield: 3, desc: "生机盎然，炼丹常备。" },
    { id: "CAO-003", name: "灵谷",   growDays: 30, baseYield: 4, desc: "洞府主粮，可制灵谷糕。" },
    { id: "CAO-009", name: "宁神花", growDays: 60, baseYield: 2, desc: "二阶安神花，清心丹主材。" },
    { id: "CAO-014", name: "淬骨藤", growDays: 60, baseYield: 2, desc: "二阶炼体藤，锻骨丹主材。" },
    { id: "CAO-017", name: "地火芝", growDays: 80, baseYield: 2, desc: "三阶火性芝，金丹破境用。" },
    { id: "CAO-018", name: "雷击木", growDays: 90, baseYield: 2, desc: "三阶雷木，紫电淬脉用。" },
    { id: "CAO-025", name: "寒髓草", growDays: 100, baseYield: 2, desc: "四阶寒眼灵草，元婴丹材。" },
    { id: "CAO-041", name: "朱明火枣", growDays: 120, baseYield: 2, desc: "六阶至阳灵果，护心丹材。" },
    { id: "CAO-049", name: "九节云芝", growDays: 130, baseYield: 2, desc: "七阶蕴灵灵药。" },
    { id: "CAO-050", name: "月见草", growDays: 130, baseYield: 2, desc: "七阶安神抗业火灵草。" },
    { id: "CAO-057", name: "玄玉参", growDays: 150, baseYield: 2, desc: "八阶固本仙参。" }
  ],

  // 炉铸炼器配方（16件：统一为一~九品法宝 / 仙器 / 神器，铸成可直接穿戴生效！）
  FORGE_RECIPES: [
    { id: "FG-01", name: "赤目护腕",   tier: "一品法宝", ess: 6,   stones: 8,    mat: "CAI-001", matQty: 2, bonus: { 筋骨: 4 }, desc: "外防护腕，筋骨+4。" },
    { id: "FG-02", name: "青云玉佩",   tier: "一品法宝", ess: 8,   stones: 10,   mat: "CAO-001", matQty: 2, bonus: { 经脉: 4 }, desc: "温养经脉，经脉+4。" },
    { id: "FG-03", name: "铁纹百炼锤", tier: "二品法宝", ess: 16,  stones: 22,   mat: "CAI-001", matQty: 3, bonus: { 筋骨: 8, 丹田: 4 }, desc: "沉重炉兵，破绽与出力兼备。" },
    { id: "FG-04", name: "观微铜镜",   tier: "二品法宝", ess: 20,  stones: 28,   mat: "CAO-009", matQty: 2, bonus: { 神魂: 10 }, desc: "稳固识海，神魂+10。" },
    { id: "FG-05", name: "赤铜炉甲",   tier: "三品法宝", ess: 36,  stones: 55,   mat: "CAO-017", matQty: 2, bonus: { 筋骨: 18, 丹田: 10 }, desc: "地火锻造，扛压极佳。" },
    { id: "FG-06", name: "紫电穿云靴", tier: "三品法宝", ess: 44,  stones: 68,   mat: "CAO-018", matQty: 2, bonus: { 经脉: 16, 神魂: 12 }, desc: "步法迅捷如雷。" },
    { id: "FG-07", name: "寒髓定心簪", tier: "四品法宝", ess: 58,  stones: 90,   mat: "CAO-025", matQty: 2, bonus: { 神魂: 22, 经脉: 14 }, desc: "寒眼玉髓雕琢，稳护元婴。" },
    { id: "FG-08", name: "赤檀镇魂印", tier: "四品法宝", ess: 65,  stones: 110,  mat: "CAO-073", matQty: 3, bonus: { 丹田: 22, 神魂: 18 }, desc: "古赤檀心木刻就，护道压邪。" },
    { id: "FG-09", name: "照胆玄雷剑", tier: "五品法宝", ess: 95,  stones: 180,  mat: "CAI-010", matQty: 4, bonus: { 筋骨: 30, 神魂: 24 }, desc: "残韵灵屑淬成，斩魔破妄。" },
    { id: "FG-10", name: "太清护心镜", tier: "六品法宝", ess: 130, stones: 260,  mat: "CAO-041", matQty: 2, bonus: { 丹田: 36, 神魂: 32 }, desc: "炼虚护身宝镜。" },
    { id: "FG-11", name: "九节蕴灵袍", tier: "八品法宝", ess: 190, stones: 420,  mat: "CAO-049", matQty: 2, bonus: { 经脉: 48, 丹田: 40 }, desc: "九节云芝织就，灵机循环生生不息。" },
    { id: "FG-12", name: "望舒月轮环", tier: "八品法宝", ess: 240, stones: 540,  mat: "CAO-050", matQty: 2, bonus: { 神魂: 62, 经脉: 36 }, desc: "抗无明业火之太阴仙品法宝。" },
    { id: "FG-13", name: "玄玉混沌盾", tier: "八品法宝", ess: 310, stones: 720,  mat: "CAO-057", matQty: 2, bonus: { 筋骨: 75, 丹田: 55 }, desc: "固本仙盾，扛界压如无物。" },
    { id: "FG-14", name: "定风辟雷珠", tier: "八品法宝", ess: 380, stones: 960,  mat: "CORE-1000", matQty: 2, bonus: { 筋骨: 60, 神魂: 70 }, desc: "渡劫避雷镇风仙宝。" },
    { id: "FG-15", name: "万炉星河幡", tier: "九品法宝", ess: 620, stones: 1600, mat: "CORE-10000", matQty: 2, bonus: { 筋骨: 120, 丹田: 120 }, desc: "引三界星火护持神国。" },
    { id: "FG-16", name: "归元天道炉甲",tier: "九品法宝", ess: 900, stones: 2400, mat: "MYTH-HZL", matQty: 1, bonus: { 筋骨: 180, 经脉: 160, 丹田: 160, 神魂: 160 }, desc: "至高神品法宝，终战战甲！" }
  ],

  // 百艺五道熟练度阶位（灵植 / 炼丹 / 炼器 / 制符 / 布阵）
  SKILL_MASTERY_DEFS: [
    { key: "garden",    name: "灵植", bonusDesc: "药圃收获量" },
    { key: "alchemy",   name: "炼丹", bonusDesc: "极品率/降浊" },
    { key: "forge",     name: "炼器", bonusDesc: "锻造属性加成" },
    { key: "talisman",  name: "制符", bonusDesc: "双符成符率" },
    { key: "formation", name: "布阵", bonusDesc: "炉壁阵威加成" }
  ],
  MASTERY_RANKS: [
    { idx: 0, name: "入门", min: 0,    bonusPct: 0 },
    { idx: 1, name: "小成", min: 60,   bonusPct: 8 },
    { idx: 2, name: "精通", min: 180,  bonusPct: 16 },
    { idx: 3, name: "大成", min: 400,  bonusPct: 26 },
    { idx: 4, name: "大师", min: 800,  bonusPct: 38 },
    { idx: 5, name: "宗师", min: 1500, bonusPct: 52 }
  ],
  getMasteryRank(xp = 0) {
    const val = Math.max(0, Math.floor(xp || 0));
    const ranks = this.MASTERY_RANKS;
    let cur = ranks[0];
    for (const r of ranks) {
      if (val >= r.min) cur = r;
    }
    const next = ranks[cur.idx + 1] || null;
    const pct = next ? Math.min(100, Math.round(((val - cur.min) / Math.max(1, next.min - cur.min)) * 100)) : 100;
    return { idx: cur.idx, name: cur.name, bonusPct: cur.bonusPct, xp: val, prevXp: cur.min, nextXp: next ? next.min : cur.min, nextName: next ? next.name : "满级", pct, isMax: !next };
  },

  // 行动栏：大数值精力消耗（10~35，休整调息不耗精力并恢复 50% 精力/耗时 3 天，新增「凝神观想」专练神念！）
  ACTIONS: [
    { key: "herb",      name: "采药寻材", sub: "15精力·获草", icon: "herb",     ap: 15, unlockKey: "herb" },
    { key: "rest",      name: "休整调息", sub: "回50%·耗3天", icon: "heal",     ap: 0,  unlockKey: "rest" },
    { key: "cultivate", name: "吐纳修炼", sub: "20精力·修为", icon: "qi",       ap: 20, unlockKey: "cultivate" },
    { key: "spirit",    name: "凝神观想", sub: "20精力·神念", icon: "spirit",   ap: 20, unlockKey: "cultivate" },
    { key: "explore",   name: "外出历练", sub: "35精力·战/遇", icon: "compass", ap: 35, unlockKey: "explore" },
    { key: "body",      name: "淬体炼体", sub: "25精力·炉壁", icon: "body",     ap: 25, unlockKey: "body" },
    { key: "talk",      name: "围炉夜话", sub: "10精力·道心", icon: "tea",      ap: 10, unlockKey: "rest" },
    { key: "warm",      name: "温炉修壁", sub: "15精力·修炉", icon: "repair",   ap: 15, unlockKey: "furnace" }
  ]
};
