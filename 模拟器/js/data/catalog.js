/* 《炉天问道》核心图鉴库（忠实整理自 v0.5 物品总谱 & v0.6 图鉴 731 条核心代表） */
window.BMYL = window.BMYL || {};

BMYL.Catalog = {
  // 物品库（灵草/丹药/灵符/材料/灰/灵食/特殊）
  items: {
    // 灵草
    "CAO-001": { id: "CAO-001", name: "青芜草", cat: "herb", tier: 1, eq: 1.8, price: 3, elem: "木", desc: "最常用一阶灵草，温和回灵，炉灰催芽对象。" },
    "CAO-002": { id: "CAO-002", name: "回春花", cat: "herb", tier: 1, eq: 1.8, price: 3, elem: "木", desc: "蕴生机，春采为佳，回春丹与回灵丹主材。" },
    "CAO-003": { id: "CAO-003", name: "灵谷", cat: "herb", tier: 1, eq: 1.4, price: 2, elem: "土", desc: "洞府主粮，可制灵食、辟谷丹与灵宠饲料。" },
    "CAO-009": { id: "CAO-009", name: "宁神花", cat: "herb", tier: 2, eq: 4.8, price: 7, elem: "木", desc: "安神定念，清心丹/定神丹辅材。" },
    "CAO-014": { id: "CAO-014", name: "淬骨藤", cat: "herb", tier: 2, eq: 4.8, price: 7, elem: "木", desc: "强筋骨的二阶灵藤，炼体辅助。" },
    "CAO-017": { id: "CAO-017", name: "地火芝", cat: "herb", tier: 3, eq: 12, price: 18, elem: "火", desc: "地火窟岩缝所生，金纹破境丹主材。" },
    "CAO-018": { id: "CAO-018", name: "雷击木", cat: "herb", tier: 3, eq: 12, price: 18, elem: "雷", desc: "荒骨原百年雷击木，紫电淬脉与惊雷符引。" },
    "CAO-025": { id: "CAO-025", name: "寒髓草", cat: "herb", tier: 4, eq: 30, price: 45, elem: "水", desc: "浮光海寒眼至寒灵草，调和火性。" },
    "CAO-041": { id: "CAO-041", name: "朱明火枣", cat: "herb", tier: 6, eq: 180, price: 270, elem: "火", desc: "神荒古战场至阳灵果，太清护心丹主材。" },
    "CAO-049": { id: "CAO-049", name: "九节云芝", cat: "herb", tier: 7, eq: 456, price: 680, elem: "木", desc: "九节为年，蕴灵与护心高阶灵药。" },
    "CAO-050": { id: "CAO-050", name: "月见草", cat: "herb", tier: 7, eq: 456, price: 680, elem: "水", desc: "望舒月井夜开，稳神魂、抗业火。" },
    "CAO-057": { id: "CAO-057", name: "玄玉参", cat: "herb", tier: 8, eq: 1140, price: 1700, elem: "土", desc: "补气固本之珍，八转丹药基石。" },
    "CAO-073": { id: "CAO-073", name: "赤檀叶", cat: "herb", tier: 3, eq: 10, price: 15, elem: "木", desc: "青云坞古赤檀落叶，泡茶安神，灵祠亲和。" },
    "CAO-075": { id: "CAO-075", name: "灵泉水", cat: "mat", tier: 1, eq: 1.0, price: 1, elem: "水", desc: "常用炼丹媒材。" },
    // 仙界/神界神话灵果（07 号圣经）
    "MYTH-P3000": { id: "MYTH-P3000", name: "三千年蟠桃", cat: "herb", tier: 6, eq: 400, price: 900, elem: "木", effect: { lifespanAdd: 0.2, qiPct: 1.0 }, desc: "瑶池仙果，增寿稳元。" },
    "MYTH-P9000": { id: "MYTH-P9000", name: "九千年蟠桃", cat: "herb", tier: 8, eq: 1800, price: 4200, elem: "木", effect: { lifespanAdd: 0.35, body: { 丹田: 40, 神魂: 40 } }, desc: "瑶池极品，重塑老君仙尊躯体辅材！" },
    "MYTH-RSG":   { id: "MYTH-RSG",   name: "五庄观人参果", cat: "herb", tier: 8, eq: 2000, price: 4800, elem: "木", effect: { demon: -100, toxin: -3, body: { 筋骨: 35, 神魂: 45 } }, desc: "草还丹果，以净蚀灰救活果树获赠。" },
    "MYTH-HZL":   { id: "MYTH-HZL",   name: "黄中李", cat: "herb", tier: 9, eq: 5000, price: 12000, elem: "净", effect: { body: { 筋骨: 120, 经脉: 120, 丹田: 120, 神魂: 120 } }, desc: "荒古神墓极品神果，神格破境无副作用！" },

    // 灵材 / 回元灰 / 兽核内丹（斗罗年份制）
    "CAI-001": { id: "CAI-001", name: "炉材·粗灵铁", cat: "mat", tier: 1, eq: 2.0, price: 3, elem: "金", desc: "修补炉壁与锻造器胚的基础灵材。" },
    "CAI-010": { id: "CAI-010", name: "残韵灵屑", cat: "mat", tier: 2, eq: 4.0, price: 6, elem: "蚀", desc: "炉解战斗残韵所得，可用于炉铸与温炉。" },
    "HUI-01": { id: "HUI-01", name: "太清炉灰·药渣灰", cat: "ash", tier: 1, eq: 2.0, price: 3, elem: "木", desc: "丹渣腐熟而成，适配草木灵药催熟提质（连施3次过燥烧根）。" },
    "HUI-02": { id: "HUI-02", name: "太清炉灰·炉壁灰", cat: "ash", tier: 2, eq: 4.0, price: 6, elem: "火", desc: "温炉剥落火性炉灰，大幅提升年份积累速度。" },
    "HUI-03": { id: "HUI-03", name: "太清炉灰·矿渣灰", cat: "ash", tier: 2, eq: 4.0, price: 6, elem: "金", desc: "炉解废铁边角料，提升药材产量与抗蚀性。" },
    "HUI-04": { id: "HUI-04", name: "太清炉灰·兽骨灰", cat: "ash", tier: 2, eq: 5.0, price: 8, elem: "土", desc: "凶兽骨灰肥田，稳固药圃田力不易板结。" },
    "HUI-05": { id: "HUI-05", name: "太清炉灰·净蚀灰", cat: "ash", tier: 3, eq: 10.0, price: 15, elem: "净", desc: "净蚀残灰，化解浊气、五庄观治活人参果树神灰！" },
    "CORE-10":    { id: "CORE-10",    name: "十年兽核",     cat: "core", tier: 1, eq: 5,   price: 10,  age: 10,     elem: "土", desc: "一阶幼兽内丹：入炉药效×1.0，丹毒略高。" },
    "CORE-100":   { id: "CORE-100",   name: "百年凶兽内丹", cat: "core", tier: 2, eq: 14,  price: 26,  age: 100,    elem: "火", desc: "筑基凶兽内丹：入炉药效×1.35，丹毒降至×0.6。" },
    "CORE-1000":  { id: "CORE-1000",  name: "千年灵兽内丹", cat: "core", tier: 3, eq: 36,  price: 68,  age: 1000,   elem: "雷", desc: "金丹/元婴内丹：入炉药效×1.8，丹毒×0.4，可引丹雷！" },
    "CORE-10000": { id: "CORE-10000", name: "万年神兽内丹", cat: "core", tier: 5, eq: 120, price: 240, age: 10000,  elem: "净", desc: "极稀万年兽核：药效×2.6、丹毒×0.15，必引五色丹雷！" },

    // 丹药（丹印保底极品）
    "DAN-001": { id: "DAN-001", name: "青芜回春丹", cat: "pill", tier: 1, eq: 4, price: 12, sellCap: 3, elem: "木", effect: { hpPct: 0.4, clearInjury: 1, toxin: 0.4 }, recipe: { "CAO-001": 1, "CAO-002": 1, "CAO-075": 1 }, desc: "回复40%气血，清1轻度异常（极品丹毒+0.4）。" },
    "DAN-002": { id: "DAN-002", name: "养脉丹", cat: "pill", tier: 1, eq: 4, price: 14, elem: "木", effect: { loadPct: -0.2, toxin: 0.4 }, recipe: { "CAO-001": 1, "CAO-075": 1 }, desc: "负荷-20%安全值，温养经脉。" },
    "DAN-003": { id: "DAN-003", name: "净尘丹", cat: "pill", tier: 1, eq: 4, price: 14, elem: "水", effect: { toxin: -1.5 }, recipe: { "CAO-001": 1, "CAO-075": 1 }, desc: "清除1.5层丹毒与轻度蚀染。" },
    "DAN-004": { id: "DAN-004", name: "聚气丹", cat: "pill", tier: 1, eq: 4, price: 16, elem: "木", effect: { expBuff: 0.25, toxin: 0.4 }, recipe: { "CAO-001": 2, "CAO-075": 1 }, desc: "下30天吐纳修速+25%（连服耐药减半）。" },
    "DAN-005": { id: "DAN-005", name: "回气丹", cat: "pill", tier: 1, eq: 4, price: 12, elem: "水", effect: { qiPct: 0.35, apPct: 0.45, toxin: 0.4 }, recipe: { "CAO-002": 1, "CAO-075": 1 }, desc: "回复35%灵力与45%精力。" },
    "DAN-009": { id: "DAN-009", name: "锻骨丹", cat: "pill", tier: 2, eq: 8, price: 28, elem: "土", effect: { body: { 筋骨: 3 }, loadFlat: 16, toxin: 0.4 }, recipe: { "CAO-001": 1, "CAO-014": 1 }, desc: "筋骨+3，负荷+16。淬体主丹。" },
    "DAN-010": { id: "DAN-010", name: "清心丹", cat: "pill", tier: 2, eq: 8, price: 32, elem: "木", effect: { toxin: -2, demon: -20 }, recipe: { "CAO-009": 1, "CAO-075": 1 }, desc: "清2层丹毒，抚平心魔。" },
    "DAN-011": { id: "DAN-011", name: "回灵丹", cat: "pill", tier: 2, eq: 8, price: 26, elem: "木", effect: { qiPct: 0.55, apPct: 0.7, toxin: 0.4 }, recipe: { "CAO-003": 2, "CAO-002": 1 }, desc: "回复55%灵力与70%精力。" },
    "DAN-017": { id: "DAN-017", name: "筑基丹", cat: "pill", tier: 3, eq: 12, price: 32, elem: "木", breakthrough: "zhuji", effect: { toxin: 0.4 }, recipe: { "CAO-001": 2, "CAO-002": 2 }, desc: "Lv11「一炉初成」筑基破境物。" },
    "DAN-019": { id: "DAN-019", name: "化浊丹", cat: "pill", tier: 3, eq: 12, price: 42, elem: "水", effect: { toxin: -2, turbidity: -8 }, recipe: { "CAO-001": 1, "HUI-01": 1 }, desc: "清2层丹毒并化解8点洞府浊气。" },
    "DAN-025": { id: "DAN-025", name: "金纹破境丹", cat: "pill", tier: 4, eq: 24, price: 81, elem: "火", breakthrough: "jindan", effect: { toxin: 0.4 }, recipe: { "CAO-017": 1, "CAO-001": 2 }, desc: "Lv21「百炼成炉」金丹破境物（需灵炉或地火熔炉）。" },
    "DAN-033": { id: "DAN-033", name: "婴元丹", cat: "pill", tier: 5, eq: 60, price: 198, elem: "水", breakthrough: "yuanying", effect: { toxin: 0.4 }, recipe: { "CAO-025": 1, "CAO-009": 2 }, desc: "Lv31「照胆炼心」元婴破境物。" },
    "DAN-041": { id: "DAN-041", name: "问神丹", cat: "pill", tier: 6, eq: 150, price: 486, elem: "木", breakthrough: "huashen", effect: { toxin: 0.4 }, recipe: { "CAO-049": 1, "CAO-009": 2 }, desc: "Lv41「天序问心」化神破境物。" },
    "DAN-049": { id: "DAN-049", name: "蕴灵丹", cat: "pill", tier: 7, eq: 380, price: 1200, elem: "木", effect: { qiPct: 0.8, apPct: 0.9, loadPct: -0.3 }, recipe: { "CAO-049": 1, "CAO-057": 1 }, desc: "七转蕴灵，回80%灵力、90%精力，温养本命器与灵宠。" },
    "DAN-057": { id: "DAN-057", name: "太清护心丹", cat: "pill", tier: 8, eq: 960, price: 3000, elem: "火", effect: { hpPct: 0.9, demon: -40 }, recipe: { "CAO-041": 1, "CAO-057": 1 }, desc: "八转护心，渡劫抵御天劫与心魔。" },
    "DAN-062": { id: "DAN-062", name: "续命灵丹", cat: "pill", tier: 8, eq: 960, price: 4200, elem: "木", effect: { lifespanAdd: 0.15, toxin: 0.8 }, desc: "延长当前境界15%寿元（耐药递减，硬顶50%）。" },
    "MYTH-9JD": { id: "MYTH-9JD", name: "兜率九转金丹", cat: "pill", tier: 9, eq: 6000, price: 15000, elem: "归元", effect: { hpPct: 1.0, qiPct: 1.0, apPct: 1.0, demon: -100, toxin: -3, body: { 筋骨: 80, 神魂: 80 } }, desc: "老君独门绝学！气血灵力精力全满，集太阳/太阴真火与八卦炉炼成。" },
    "MYTH-SHENG":{ id: "MYTH-SHENG", name: "太清归元神丹", cat: "pill", tier: 9, eq: 9000, price: 24000, elem: "归元", effect: { hpPct: 1.0, qiPct: 1.0, apPct: 1.0, body: { 筋骨: 150, 丹田: 150, 神魂: 150 } }, desc: "证道神尊/神帝之无瑕底牌！全状态回满。" },
    // 仙神神话至宝（图鉴/持有奖励）
    "ART-DFZ":  { id: "ART-DFZ",  name: "定风珠", cat: "mat", tier: 4, eq: 160, price: 500, elem: "土", desc: "法宝：免疫蚀风暴雷与空间撕扯，渡劫必备！" },
    "ART-ZJHL": { id: "ART-ZJHL", name: "紫金红葫芦", cat: "mat", tier: 5, eq: 800, price: 2400, elem: "火", desc: "兜率宫遗宝，强收妖丹废火与残魂。" },
    "ART-YJP":  { id: "ART-YJP",  name: "羊脂玉净瓶", cat: "mat", tier: 5, eq: 800, price: 2400, elem: "水", desc: "净化无明业火与死水蚀土。" },
    "ART-BJS":  { id: "ART-BJS",  name: "阴阳芭蕉扇", cat: "mat", tier: 5, eq: 900, price: 2800, elem: "风", desc: "阴扇压炉温，阳扇助火破大阵。" },
    "ART-DSB":  { id: "ART-DSB",  name: "打神鞭（定道鞭）", cat: "mat", tier: 6, eq: 3200, price: 9000, elem: "净", desc: "专克占坑位之伪神叛神！" },
    "ART-LUPU": { id: "ART-LUPU", name: "《太清天道炉谱》完本", cat: "mat", tier: 7, eq: 9999, price: 0, elem: "归元", desc: "补全第一页后重开「创世神」最高规则！" },

    // 灵符 & 灵食
    "FU-001": { id: "FU-001", name: "引火符", cat: "talisman", tier: 1, eq: 2, price: 4, elem: "火", desc: "战斗中投掷造成火属性伤害并挂火印。" },
    "FU-010": { id: "FU-010", name: "金刚符", cat: "talisman", tier: 2, eq: 4, price: 9, elem: "金", desc: "全队获得护盾吸收冲击。" },
    "FU-023": { id: "FU-023", name: "封蚀符", cat: "talisman", tier: 3, eq: 10, price: 18, elem: "净", desc: "封镇蚀雾，降低洞府蚀值并削弱蚀系敌人。" },
    "SHI-01": { id: "SHI-01", name: "灵谷糕", cat: "food", tier: 1, eq: 2, price: 4, elem: "土", effect: { qiPct: 0.25, apPct: 0.25, mood: 8, expBuff: 0.1 }, desc: "围炉夜话主食，回25%灵力精力，提升未来30天修速。" },
    "SHI-04": { id: "SHI-04", name: "赤檀灵茶", cat: "food", tier: 2, eq: 4, price: 10, elem: "木", effect: { apPct: 0.3, demon: -15, mood: 15 }, desc: "安神定心，回30%精力，缓解心魔与疲惫。" }
  },

  // 《百炉谱》十二炉
  FURNACE_BOOK: [
    { name: "泥胎炉", tier: "凡炉", owner: "丹徒/药农", desc: "便宜易炸，代表炼丹并非人人有神器。" },
    { name: "青囊药炉", tier: "法宝炉", owner: "百草盟", desc: "保温稳妥，适合一至三转常规丹。" },
    { name: "骨炭炉", tier: "法宝炉", owner: "白牙部", desc: "兽骨猛火，炼制机枢零件与兽材。" },
    { name: "素心炉", tier: "玄炉", owner: "苏青梧（初）", desc: "白瓷炉身，少丹毒稳火。" },
    { name: "栖梧炉", tier: "天炉·本命", owner: "苏青梧", desc: "观火炉升华，炉灵小栖，与栖梧焰共鸣。" },
    { name: "照影器炉", tier: "玄炉", owner: "谢观澜", desc: "炉身如镜，照裂纹、温炉壁、修界钉。" },
    { name: "朱明赤霞炉", tier: "天炉", owner: "丹霞谷·姜岐", desc: "急火霸道，象征急功近利。" },
    { name: "催薪炉", tier: "禁炉", owner: "丹霞谷禁术", desc: "以寿元为薪炼燃寿丹，遗留业火焦痕。" },
    { name: "天序衡炉", tier: "天炉·制式", owner: "天序院/闻人镜", desc: "纯化道果，却把杂韵排成海量蚀渣。" },
    { name: "万炉殿·炼界炉", tier: "仙炉/禁炉", owner: "仙庭万炉殿", desc: "仿八封炉只学抽灵不学循环。" },
    { name: "九地共炉", tier: "道炉/民炉", owner: "古炉祖/民间", desc: "把一地灵机炼成灯火暖炉与灵肥。" },
    { name: "百炼炉（八封/归元）", tier: "道炉·谱外第一", owner: "李青风/灰团", desc: "母炉最后火种。八印：丹田护录解庐镇归。" }
  ],

  // 《焰谱图录》上卷七奇焰 + 下卷五源火
  FLAMES: [
    { id: "HY-01", name: "栖梧焰", kind: "奇焰·玄阶", elem: "木火", ch: 1, spiritName: "栖梧火雀灵", desc: "苏青梧初始奇焰，温和控火、灼烧挂印。" },
    { id: "HY-02", name: "赤铜焰", kind: "奇焰·灵→玄", elem: "火金", ch: 7, spiritName: "赤铜火童", desc: "地火窟熔甲破防，适合炼器与破甲流。" },
    { id: "HY-03", name: "寒溟焰", kind: "奇焰·玄阶", elem: "水冰", ch: 12, spiritName: "寒溟水狐灵", desc: "浮光海寒眼冻结净蚀，稳丹降温。" },
    { id: "HY-04", name: "紫电炎", kind: "奇焰·玄阶", elem: "雷", ch: 8, spiritName: "雷豹火灵", desc: "荒骨原雷暴夜诞，提速暴击破绽。" },
    { id: "HY-05", name: "赭皇焰", kind: "奇焰·天阶", elem: "土", ch: 16, spiritName: "岩铠火灵", desc: "神荒熔核护盾反伤，与护印绝配。" },
    { id: "HY-06", name: "归墟冷焰", kind: "奇焰·天阶", elem: "蚀幽", ch: 18, spiritName: "幽灯火灵", desc: "柳观火残焰，净化业火与冷终结。" },
    { id: "HY-07", name: "太初源焰", kind: "奇焰·劫阶", elem: "归元", ch: 23, spiritName: "太初火莲灵", desc: "七焰调和，万炉同燃分火核心。" },
    { id: "HY-08", name: "三昧真火", kind: "源火·人火", elem: "心火", ch: 7, desc: "不占奇焰槽！焚丹毒、净心魔、稳九转。" },
    { id: "HY-09", name: "南明离火", kind: "源火·天火（隐藏）", elem: "离火", ch: 16, desc: "朱明残巢，令栖梧焰进阶南明栖梧焰。" },
    { id: "HY-10", name: "太阳真火", kind: "源火·日火（隐藏）", elem: "至阳", ch: 22, desc: "日炉残室，极高爆发破防灼烧。" },
    { id: "HY-11", name: "太阴真火", kind: "源火·月火（隐藏）", elem: "至阴", ch: 23, desc: "望舒月井，极寒安神，进阶寒溟焰。" },
    { id: "HY-12", name: "无明业火", kind: "源火·禁火（敌用）", elem: "业", ch: 17, desc: "不可收服装备，须以冷焰+三昧+炉解净化。" }
  ],

  // 灵宠 8 种 + 丹灵小满
  PETS: [
    { id: "CH-01", name: "吞金貂·阿团", elem: "金", role: "器坊/寻矿", unlockCh: 3, desc: "白阿离带来的馋嘴小貂，嗅金属宝箱极灵。" },
    { id: "CH-02", name: "丹火兔·栗子", elem: "火", role: "丹房看火", unlockCh: 6, desc: "扩大火候舒适区，降全队丹毒。" },
    { id: "CH-03", name: "灰羽鹤·阿青", elem: "风木", role: "灵田采药", unlockCh: 6, desc: "标记药草，助战全队提速。" },
    { id: "CH-04", name: "石甲龟·老石", elem: "土", role: "守庐三足", unlockCh: 8, desc: "替生命最低队友承伤。" },
    { id: "CH-05", name: "镜纹蝶·小镜", elem: "神魂", role: "符室稳纹", unlockCh: 9, desc: "提示隐藏符纹与幻象。" },
    { id: "CH-06", name: "青木蚕·绵绵", elem: "木", role: "灵田松土", unlockCh: 13, desc: "破除板结、改良灰毒。" },
    { id: "CH-07", name: "赤羽雀·小火", elem: "火", role: "丹房/器坊", unlockCh: 6, desc: "挂火印，加热助阵。" },
    { id: "CH-08", name: "墨鳞幼蛟·墨墨", elem: "水", role: "灌溉/破甲", unlockCh: 13, desc: "水下开路，群体破甲。" },
    { id: "LT-01", name: "丹灵·小满", elem: "孕灵", role: "丹房火候", unlockCh: 7, desc: "九转孕灵丹化形。护她存活可降丹渣、稳九转、全队回春。" }
  ],

  // 四灵
  FOUR_SPIRITS: [
    { id: "chitan", name: "赤檀（鹿灵）", elem: "木", unlockCh: 11, skill: "赤檀·鹿鸣：全队回20%血+护盾" },
    { id: "fuguang", name: "浮光（鳐灵）", elem: "水", unlockCh: 12, skill: "浮光·潮生：全队提速+再动" },
    { id: "panyue", name: "磐岳（龟灵）", elem: "土", unlockCh: 17, skill: "磐岳·镇山：全队减伤30%+反伤" },
    { id: "xulian", name: "墟莲（莲灵）", elem: "净", unlockCh: 23, skill: "墟莲·净世：全队回40%血+清蚀+复苏" }
  ],

  // 功法代表
  TECHNIQUES: [
    { id: "XG-01", name: "《青云养脉诀（残）》", grade: "凡·残", conv: 0.66, elem: "木", desc: "青云坞流传的吐纳残篇，温和引气。" },
    { id: "XG-05", name: "《百炼锻骨篇》", grade: "凡→灵·炼体", conv: 0.85, elem: "土", desc: "第4章断碑所得：筋骨60%/丹田40%，加厚人身炉壁。" },
    { id: "XG-73", name: "《百炼炉心诀》", grade: "谱外·随炉阶", conv: 1.25, elem: "归元", desc: "李家守炉匠心法，调和驳脉相冲，对应八封神印。" }
  ],

  // 炉芯三选一
  CORES: [
    { key: "war", name: "战炉芯", desc: "逆序伤害 +18%，破绽目标追加真伤。" },
    { key: "guard", name: "守炉芯", desc: "护盾强度 +25%，炉天罩额外反震与净异常。" },
    { key: "hua", name: "化炉芯", desc: "炉解回灵 +20%，敌方行动易被延后。" }
  ]
};
