/* 五卷二十五章主线圣经、同伴、八封残页与三结局（已应用 v1.0 冲突裁决口径） */
window.BMYL = window.BMYL || {};

BMYL.Story = {
  // 四位同伴 + 沈渡
  COMPANIONS: [
    { id: "su", name: "苏青梧", title: "丹霞谷丹修 · 栖梧炉", role: "丹房 / 群体火法 / 净化", elem: "火", joinCh: 2, color: "#f07043",
      desc: "高傲却心软的丹道天才，拒炼燃寿丹。双焰槽可装奇焰/源火，金丹初凝三昧真火。",
      personalEndCh: 18, personalTag: "丹心不灭" },
    { id: "bai", name: "白阿离", title: "白牙部猎手 · 百机匣", role: "外事 / 契纹爆发 / 机枢", elem: "金", joinCh: 2, color: "#e8c96c",
      desc: "荒骨原好胜少女，携吞金貂阿团与百机匣。以契试结契或归灵，终成归灵猎手。",
      personalEndCh: 18, personalTag: "烛夜定契" },
    { id: "sang", name: "桑禾", title: "末代守灵人 · 赤檀枝", role: "灵田 / 四灵灵域 / 治疗", elem: "木", joinCh: 2, color: "#52c484",
      desc: "青芜坞小守灵人，认死理却极温柔。掌控回元灰灵田与四灵唤灵技。",
      personalEndCh: 23, personalTag: "四灵共生" },
    { id: "xie", name: "谢观澜", title: "天工阁弃徒 · 照胆", role: "器阵阁 / 观照识海 / 温炉", elem: "雷", joinCh: 9, color: "#7cc8f7",
      desc: "蒙眼游方器修，第一个认出“八封非八卦”。观微→洞真→照虚→无垢，主修界钉。",
      personalEndCh: 19, personalTag: "守界无垢" }
  ],

  // 8 页八封残页（按 v1.0 裁决：Ch6/7/9/14×2/18×2/22）
  SEAL_PAGES: [
    { page: 1, ch: 6, title: "八封残页·一｜说书人的八卦炉", text: "丹霞城茶楼流传三版老君八卦炉段子。灰团盯着画错一半的炉图喃喃：八封，不是八卦。" },
    { page: 2, ch: 7, title: "八封残页·二｜古丹庭壁画", text: "地火窟偏殿初代丹祖手记：八封归元，非老君也。万火当归民用，不当以寿作薪。" },
    { page: 3, ch: 9, title: "八封残页·三｜八封炉图残卷", text: "谢观澜以观照识海对纹：炉盖八道旧纹正是上古《八封炉图》！并首次叫出古名“归元炉”。" },
    { page: 4, ch: 14, title: "八封残页·四｜共炉文明", text: "天工残阁留影：古炉祖曾铸九口地炉与一口母炉，令灵机循环共享。" },
    { page: 5, ch: 14, title: "八封残页·五｜误传由来", text: "升仙台毁共炉后，凡人将“八封炉”听成“八卦炉”，将古炉祖神化成传说。" },
    { page: 6, ch: 18, title: "八封残页·六｜沈家守炉匠", text: "沈拙交底：沈家三千年伪装破炉藏于青芜坞；天序院只查纯脉，反成灯下黑。" },
    { page: 7, ch: 18, title: "八封残页·七｜炉灵灰团", text: "灰团是古炉祖最后一缕神念点化的火种。它爱吃丹渣，记住的只有那句“灵机守恒”。" },
    { page: 8, ch: 22, title: "八封残页·八｜炼界与归元", text: "万炉殿壁画揭露：仙庭炼界丹只学八封炉抽灵，不学循环，终致归墟蚀海淤积。" }
  ],

  // 25 章主线圣经
  CHAPTERS: [
    { ch: 1, vol: "卷一·青芜炉火", title: "祈灵节的破炉", lvRange: [1, 2], loc: "qingwu",
      summary: "青芜坞祈灵节前夕，古赤檀鹿角生出灰白蚀斑。你在百宝斋旧物箱里翻出三足小破炉，初见炉盖内八道旧纹，阿婆却说是老君八卦炉掉下的渣。",
      boss: "mob_field_rat", unlockText: "解印·归墟｜炉纹图鉴第1页",
      rewards: { exp: 140, stones: 8, ess: 8, items: { "CAO-001": 3, "CAO-002": 2, "CAO-075": 3, "CAI-001": 3 }, seal: "jie" } },
    { ch: 2, vol: "卷一·青芜炉火", title: "蚀雾进村", lvRange: [3, 4], loc: "qingwu",
      summary: "祈灵节夜蚀雾伴随兽潮来袭。蚀纹獾王撞击灵祠，破炉自燃唤醒失忆炉灵灰团。苏青梧、白阿离、桑禾并肩入队，学会炉录「裂地扑」与木火通明。",
      boss: "boss_badger", unlockText: "录印·照影｜灰团觉醒｜苏/白/桑入队",
      rewards: { exp: 260, stones: 12, ess: 20, items: { "CAI-001": 4, "CAI-010": 3, "FU-001": 3 }, seal: "lu", companions: ["su", "bai", "sang"] } },
    { ch: 3, vol: "卷一·青芜炉火", title: "清序使进村", lvRange: [5, 6], loc: "qingwu",
      summary: "闻人镜率清序队宣布青芜坞失序，限期三日清收。你在百宝斋后院初次开启炉中庐，借丹印炼出首炉极品青芜回春丹，炉灰扫到墙角竟一夜催芽！",
      boss: null, unlockText: "丹印·百炼初醒｜田印·回元｜庐印·炉中｜阿团随行",
      rewards: { exp: 320, stones: 15, ess: 15, items: { "DAN-001": 3, "HUI-01": 2, "FU-023": 2 }, seal: "dan", extraSeals: ["tian", "luo"], pets: ["CH-01"] } },
    { ch: 4, vol: "卷一·青芜炉火", title: "废弃灵祠", lvRange: [7, 8], loc: "qixia",
      summary: "绕水道探栖霞山前山蚀雾林，发现被凿去名字的第107号灵祠地宫。断碑悟《百炼锻骨篇》明晰“人身亦炉鼎”，战蚀根傀夺灵枢余韵与赤檀灵枝。",
      boss: "boss_root_puppet", unlockText: "《百炼锻骨篇》｜炉芯三选一｜炼体承载",
      rewards: { exp: 420, stones: 20, ess: 25, items: { "DAN-009": 2, "CAO-073": 2, "CAI-001": 4 }, tech: "XG-05" } },
    { ch: 5, vol: "卷一·青芜炉火", title: "赤檀鹿鸣，离开青芜", lvRange: [9, 10], loc: "qixia",
      summary: "祠外遭闻人镜截杀！百炼炉自行三足立地、炉盖化作炉天罩硬挡序印一击，炉壁裂至25/100。赤檀最后鹿鸣震退强敌，山脚破庙迎来筑基道试「一炉初成」。",
      boss: "boss_wenren_ch5", trialKey: "zhuji", unlockText: "护印初显（炉壁裂纹）｜筑基道试",
      rewards: { exp: 520, stones: 30, ess: 30, items: { "DAN-017": 1, "DAN-002": 2 }, seal: "hu", wallSet: 25 } },

    { ch: 6, vol: "卷二·九州风雷", title: "丹霞百草", lvRange: [11, 13], loc: "danxia",
      summary: "抵丹霞城，一秤斋老算盘将歇云小院抵给众人。清蚀雾后正式开启归庐经营、天衡账本与回元灰一旬循环；茶楼听“八卦炉”说书得八封残页·一。",
      boss: "mob_danxia_wave", unlockText: "歇云小院｜天衡账本｜回元灰正式化｜残页·一",
      rewards: { exp: 950, stones: 60, ess: 40, items: { "HUI-01": 4, "CAO-001": 6, "CAO-002": 4, "CAO-003": 6, "CAO-075": 6, "SHI-01": 3 }, pages: [1], pets: ["CH-02", "CH-03", "CH-07"] } },
    { ch: 7, vol: "卷二·九州风雷", title: "地火窟的丹灵", lvRange: [14, 16], loc: "dihuo",
      summary: "潜入地火窟夺赤铜焰，苏青梧继承观火炉升为栖梧炉并初凝三昧真火。战噬焰貘后遇九转丹灵小满；当众拒绝姜岐燃寿丹，迎来金丹道试「百炼成炉」。",
      boss: "boss_flame_tapir", trialKey: "jindan", branch: "xiaoman", unlockText: "赤铜焰｜栖梧炉｜三昧初凝｜丹印圆融｜残页·二",
      rewards: { exp: 1100, stones: 90, ess: 55, items: { "CAO-017": 3, "DAN-025": 1, "DAN-010": 2 }, pages: [2], flames: ["HY-02", "HY-08"] } },
    { ch: 8, vol: "卷二·九州风雷", title: "荒骨原契坛", lvRange: [17, 19], loc: "huanggu",
      summary: "白牙部“不猎之约”与雷暴夜收紫电炎。契坛战荒兽吞月犴，白阿离解锁御窍与育灵室，走入结契或归灵之路。",
      boss: "boss_moon_hound", unlockText: "紫电炎｜育灵室｜御窍解锁",
      rewards: { exp: 2200, stones: 120, ess: 80, items: { "CAO-018": 3, "DAN-009": 3, "FU-010": 3 }, flames: ["HY-04"], pets: ["CH-04"] } },
    { ch: 9, vol: "卷二·九州风雷", title: "天工器冢", lvRange: [20, 22], loc: "qizhong",
      summary: "遇蒙眼器修谢观澜，以观照识海认出“不是八卦，是八封”。照影器炉温炉补壁将裂纹100%修复，百炼炉晋升灵炉（4–6转），谢观澜入队！",
      boss: "boss_thousand_hand_remnant", trialKey: "yuanying", unlockText: "灵炉阶｜谢观澜入队｜护印正式｜炉壁修复｜残页·三",
      rewards: { exp: 2800, stones: 180, ess: 120, items: { "DAN-033": 1, "CAI-001": 10, "CAO-009": 4 }, pages: [3], companions: ["xie"], pets: ["CH-05"], wallFull: true, furnaceTier: "ling" } },
    { ch: 10, vol: "卷二·九州风雷", title: "升仙台", lvRange: [23, 25], loc: "tianxu",
      summary: "潜入天序城找到第107号灵祠阿蘅残念，目击升仙台抽灵与蚀渣池真相。战闻人镜后衡钧现身招揽，你断然拒绝，于化神道试「天序问心」中撕开界缝坠入灵界！",
      boss: "boss_wenren_ch10", trialKey: "huashen", unlockText: "化神逆升｜名册残页｜卷二终章",
      rewards: { exp: 3800, stones: 240, ess: 160, items: { "DAN-041": 1, "FU-023": 3 }, clue: "clue_107" } },

    { ch: 11, vol: "卷三·玄溟潮生", title: "逆升者", lvRange: [26, 28], loc: "lingdu",
      summary: "玄溟潮滩获舟婆婆不系舟搭救，于玄溟灵都立灵界锚点。救浮光幼鳐，第一灵赤檀复苏归位，唤灵技与灵域全面开启。",
      boss: null, unlockText: "灵界锚点｜第一灵·赤檀归位",
      rewards: { exp: 5500, stones: 320, ess: 200, items: { "CAO-025": 4, "SHI-04": 4 }, spirits: ["chitan"] } },
    { ch: 12, vol: "卷三·玄溟潮生", title: "浮光海·鲸落", lvRange: [29, 31], loc: "fuguang",
      summary: "鲸落三方争执，以天衡账本说服钱潮生。寒眼收寒溟焰，战沉钟鲸煞，迎回第二灵浮光！",
      boss: "boss_whale_shade", unlockText: "寒溟焰｜第二灵·浮光归位",
      rewards: { exp: 7500, stones: 420, ess: 260, items: { "CAO-025": 5, "DAN-011": 5 }, flames: ["HY-03"], spirits: ["fuguang"] } },
    { ch: 13, vol: "卷三·玄溟潮生", title: "万契林", lvRange: [32, 34], loc: "wanqi",
      summary: "白阿离兽化加重、阿团受伤。祖树契坛前归灵一枚旧契纹重塑平等契谊，同步迎来炼虚道试「万灵同炉」。",
      boss: "boss_ink_flood_dragon", trialKey: "lianxu", unlockText: "炼虚｜归灵猎手｜绵绵与墨墨",
      rewards: { exp: 8800, stones: 520, ess: 320, items: { "CAO-049": 3, "DAN-049": 1 }, pets: ["CH-06", "CH-08"] } },
    { ch: 14, vol: "卷三·玄溟潮生", title: "天工残阁", lvRange: [35, 36], loc: "cange",
      summary: "旧界壁残骸中战千手傩·器傀。闻人镜吐露陆藏锋往事并交付《界钉完整图纸》与「界钉子核」。百炼炉升为玄炉（7–8转），得残页·四、五。",
      boss: "boss_thousand_hand_puppet", unlockText: "玄炉阶｜镇印·界钉初开｜残页·四/五",
      rewards: { exp: 12000, stones: 700, ess: 420, items: { "CAI-001": 15, "DAN-049": 2 }, pages: [4, 5], seal: "zhen", furnaceTier: "xuan", clue: "clue_blueprint" } },
    { ch: 15, vol: "卷三·玄溟潮生", title: "逆升神界", lvRange: [37, 38], loc: "lingdu",
      summary: "灵都码头三足守城战击退衡光台封锁！议会将旧鲸坞划为百炉别院，沈渡正式开山立「百炉宗」：有脉无类，废料不废！借共炉残阵逆升神界。",
      boss: "mob_lingdu_siege", unlockText: "百炉宗开山（小宗）｜卷三终章",
      rewards: { exp: 14000, stones: 900, ess: 520, items: { "CAO-049": 3, "DAN-019": 4 }, sectUnlock: "small" } },

    { ch: 16, vol: "卷四·神荒旧战", title: "神荒古战场", lvRange: [39, 41], loc: "shenhuang",
      summary: "扛住神荒界压完成合体道试「界压淬炉」，结盟神裔归灵派姜砺，于熔核收赭皇焰。南麓另有隐藏区域「朱明残巢」可挑战离巢火傀夺南明离火。",
      boss: "boss_broken_mountain", hiddenBoss: "boss_hidden_vermilion", trialKey: "heti", unlockText: "合体｜赭皇焰｜隐藏·南明离火",
      rewards: { exp: 20000, stones: 1200, ess: 700, items: { "CAO-041": 4, "DAN-057": 1 }, flames: ["HY-05"] } },
    { ch: 17, vol: "卷四·神荒旧战", title: "守灵原", lvRange: [42, 43], loc: "shouling",
      summary: "见守灵人遗族檀伯，破三处汲灵阵，以净化与炉解化解蚀化檀母四根须（首现无明业火禁火），迎回第三灵磐岳！",
      boss: "boss_tanmu", unlockText: "第三灵·磐岳归位｜四灵共生（三灵）",
      rewards: { exp: 22000, stones: 1400, ess: 800, items: { "CAO-050": 4, "CAO-057": 3 }, spirits: ["panyue"] } },
    { ch: 18, vol: "卷四·神荒旧战", title: "守炉人", lvRange: [44, 46], loc: "shouling",
      summary: "界缝中苏青梧得归墟冷焰、三昧真火大成完成「丹心不灭」；白阿离遇烛夜鹿定契收束。在废炉堆重逢父亲沈拙，获残页·六、七与《百炼炉心诀》完整版，大乘道试「炉心问火」！",
      boss: null, trialKey: "dacheng", unlockText: "大乘｜归墟冷焰｜《百炼炉心诀》｜残页·六/七",
      rewards: { exp: 26000, stones: 1800, ess: 1000, items: { "DAN-057": 2, "CAO-057": 4 }, pages: [6, 7], flames: ["HY-06"], tech: "XG-73", clue: "clue_father" } },
    { ch: 19, vol: "卷四·神荒旧战", title: "衡光天宫", lvRange: [47, 48], loc: "tiangong",
      summary: "潜入衡光天宫关三处外阵，谢观澜达「无垢」。最终对峙闻人镜，线索齐全则他托付「界钉主核」并留守外阵。百炉宗同时举行道子大考晋升山门！",
      boss: null, unlockText: "百炉宗晋升山门｜谢观澜无垢｜界钉主核",
      rewards: { exp: 32000, stones: 2200, ess: 1300, items: { "DAN-062": 1 }, sectUnlock: "mountain" } },
    { ch: 20, vol: "卷四·神荒旧战", title: "天序真人", lvRange: [49, 50], loc: "tiangong",
      summary: "攻入天序主枢首战衡钧·天序真人！揭开“炼界丹”抽灵真相，合铸完整界钉，百炉宗扩展四界分号，踏入太初仙域。",
      boss: "boss_hengjun_1", unlockText: "完整界钉｜大宗四界分号｜卷四终章",
      rewards: { exp: 36000, stones: 2800, ess: 1600, items: { "DAN-057": 2 }, sectUnlock: "great" } },

    { ch: 21, vol: "卷五·万炉同燃", title: "太初无尘", lvRange: [51, 52], loc: "taichu",
      summary: "结识清尘巷阿素，以凡尘香火抗衡仙庭纯度天劫。沈渡以三昧真火·炼心完成渡劫道试「劫火炼炉」。",
      boss: null, trialKey: "dujie", unlockText: "渡劫｜沈渡三昧炼心｜清尘巷据点",
      rewards: { exp: 44000, stones: 3500, ess: 2000, items: { "DAN-057": 3, "SHI-04": 5 } } },
    { ch: 22, vol: "卷五·万炉同燃", title: "万炉殿", lvRange: [53, 54], loc: "wanludian",
      summary: "关闭丹炉/器炉三炉眼，战万炉殿主·炼界丹傀。得残页·八，百炼炉晋升终极「天炉·归元（9转）」。顶层隐藏「日炉残室」可夺太阳真火！",
      boss: "boss_alchemy_golem", hiddenBoss: "boss_hidden_sun", unlockText: "天炉·归元｜残页·八｜隐藏·太阳真火",
      rewards: { exp: 52000, stones: 4500, ess: 2600, items: { "DAN-057": 3 }, pages: [8], furnaceTier: "tian" } },
    { ch: 23, vol: "卷五·万炉同燃", title: "归墟莲开", lvRange: [55, 56], loc: "guixu",
      summary: "穿蚀海与名字碑林，战外寂之喉·无相影，完成四灵仪式迎回第四灵墟莲！七奇焰太初源焰入手，八封神印全部点亮。隐藏「望舒月井」可得太阴真火。",
      boss: "boss_wuxiang_shadow", hiddenBoss: "boss_hidden_moon", unlockText: "归印·共炉就绪｜第四灵·墟莲｜太初源焰",
      rewards: { exp: 60000, stones: 5500, ess: 3200, items: { "DAN-062": 1 }, seal: "gui", spirits: ["xulian"], flames: ["HY-07"] } },
    { ch: 24, vol: "卷五·万炉同燃", title: "天序终局", lvRange: [57, 58], loc: "tianxu",
      summary: "回升仙台主台终战衡钧，交接界钉控制权！太初骤暗，外寂·无相裹无明业火降临，百炉宗四界分号全面守山总动员。",
      boss: "boss_hengjun_final", unlockText: "四界分号守山｜无相降临",
      rewards: { exp: 68000, stones: 6000, ess: 4000, items: { "DAN-057": 3 } } },
    { ch: 25, vol: "卷五·万炉同燃", title: "万炉同燃", lvRange: [59, 60], loc: "guixu",
      summary: "终局三阶段战外寂·无相！灰团献出母炉本源，将“被丢弃的废料与名字”拆解归元。天地寂静，唯有三道火光悬于掌心：续灯、断梯、或是共炉！",
      boss: "boss_wuxiang_final", endingGate: true, unlockText: "终局三选一：续灯 / 断梯 / 共炉",
      rewards: { exp: 80000, stones: 0, ess: 0 } }
  ],

  // 八次大境界道试（v0.8 2.3 & v0.7 3.2）
  TRIALS: {
    zhuji: { key: "zhuji", name: "一炉初成", targetRealm: "筑基", targetLv: 10, pill: "DAN-017", desc: "引灵→筑基：承压三轮超负荷冲击（+40%/+50%/+60%），须稳住炉壁与经脉。", shocks: [0.4, 0.5, 0.6] },
    jindan: { key: "jindan", name: "百炼成炉", targetRealm: "金丹", targetLv: 16, pill: "DAN-025", desc: "筑基→金丹：凝聚驳杂五气入炉心，三轮地火与掌控考验。", shocks: [0.5, 0.65, 0.8] },
    yuanying: { key: "yuanying", name: "照胆炼心", targetRealm: "元婴", targetLv: 21, pill: "DAN-033", desc: "金丹→元婴：碎丹养婴，照见并拆掉执念。", shocks: [0.55, 0.65, 0.75] },
    huashen: { key: "huashen", name: "天序问心", targetRealm: "化神", targetLv: 25, pill: "DAN-041", desc: "元婴→化神：在天序压制下守住本心与界缝。", shocks: [0.6, 0.7, 0.8] },
    lianxu: { key: "lianxu", name: "万灵同炉", targetRealm: "炼虚", targetLv: 33, pill: "DAN-049", desc: "化神→炼虚：同时承受并调和多种不属于自己的灵机。", shocks: [0.6, 0.72, 0.82] },
    heti: { key: "heti", name: "界压淬炉", targetRealm: "合体", targetLv: 39, pill: "DAN-049", desc: "炼虚→合体：在神荒界压下淬炼肉身炉壁。", shocks: [0.62, 0.75, 0.85] },
    dacheng: { key: "dacheng", name: "炉心问火", targetRealm: "大乘", targetLv: 45, pill: "DAN-057", desc: "合体→大乘：回望青芜初心，回答“你为何而修”。", shocks: [0.65, 0.76, 0.86] },
    dujie: { key: "dujie", name: "劫火炼炉", targetRealm: "渡劫", targetLv: 51, pill: "DAN-057", desc: "大乘→渡劫：三昧真火护脉，迎纯度天劫。", shocks: [0.68, 0.78, 0.88] }
  },

  // 三结局
  ENDINGS: {
    xudeng: {
      key: "xudeng", name: "续灯", tag: "不完美但可续",
      text: "你选择修补升仙台，与天序院重订新约：抽灵减半，废料回收。\n衡钧活了下来，守着新约与残破的秩序；沈拙吃完一顿热饭，仍默默转身走回界缝。灰团少了一半火星，往后总爱在炉盖上打盹。\n《百炉谱》重编那日，百炼炉列谱外第一。百炉宗与天序院并立于世——灯还亮着，只是仍要一代代人亲手添油。"
    },
    duanti: {
      key: "duanti", name: "断梯", tag: "开放与苦甜",
      text: "你一锤砸碎升仙台总阀，界壁通道轰然隔绝，四界从此各自为政。\n上界太初的灯火渐渐暗下，衡钧与那座旧时代一同沉默。父亲沈拙回到青芜坞，白日敲打铜器，夜里总独自望向再无梯子的天边。\n百炉宗成为下界自主联盟的核心——没有人再替你们收税，也没有人再替你们点灯。你们要靠自己这口灶火，撑过漫长的黑夜。"
    },
    gonglu: {
      key: "gonglu", name: "共炉 · 万炉同燃（真结局）", tag: "母炉分火 · 归元循环",
      text: "四灵齐鸣，四位同行者心意相通。你捧起八封全开的百炼炉，将灰团化作千万点温暖火星，散入人、灵、神、仙四界地脉。\n刹那间，千万座大大小小的小炉在村落、码头、山门、清尘巷同时点亮——灵机从此自己循环，不再需要唯一的升仙台，也不再需要唯一的炉主。\n衡钧自愿化作新界钉，镇住归墟裂口，名字被刻在青芜坞新立的石碑上。\n那年祈灵节，沈拙回家掌勺做了一桌热腾腾的灵谷宴。丹霞城茶楼的说书人拍下醒木，把段子改成了《八封百炼炉》。\n巴掌大的灰团趴在你肩头打了个饱嗝，小声补了一句：“……八封，不是八卦。”"
    }
  }
};
