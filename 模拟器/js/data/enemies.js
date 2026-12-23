/* 敌人模板与主线 Boss + 3 场隐藏源火 Boss（三界 243 级同步成长制，所有预设均返回数组） */
window.BMYL = window.BMYL || {};

BMYL.Enemies = {
  makeMob(realmKey, lv, name, elem, weak) {
    const A = BMYL.Constants.getA(lv);
    const cb = BMYL.Constants.getCultBase(lv);
    return {
      id: "mob_" + Math.random().toString(36).slice(2, 7),
      name, lv, elem, weak, resist: elem, isBoss: false,
      // v5.0 圣经基准：小怪 HP=4.5A / ATK=1.0A / DEF=0.45A → 同境约 1.9 回合斩杀，压一境 1 回合瞬秒！
      hpMax: Math.round(A * 4.5), hp: Math.round(A * 4.5),
      def: Math.round(A * 0.45), mdef: Math.round(A * 0.40),
      atk: Math.round(A * 1.0), spd: Math.round(A * 0.72),
      breakMax: 3, breakCur: 0, brokenTurns: 0,
      chargeSkill: "猛扑", chargeMul: 1.45, normalSkill: "撕咬",
      patternIdx: 0, rewardExp: Math.round(cb * 0.45), rewardEss: Math.max(2, Math.round(5 + lv * 2.2)), rewardStones: Math.max(3, Math.round(6 + lv * 1.5))
    };
  },

  makeElite(lv, name, elem, weak) {
    const A = BMYL.Constants.getA(lv);
    const cb = BMYL.Constants.getCultBase(lv);
    return {
      id: "elite_" + Math.random().toString(36).slice(2, 7),
      name, lv, elem, weak, resist: elem, isBoss: false, isElite: true,
      hpMax: Math.round(A * 9.0), hp: Math.round(A * 9.0),
      def: Math.round(A * 0.58), mdef: Math.round(A * 0.52),
      atk: Math.round(A * 1.35), spd: Math.round(A * 0.8),
      breakMax: 4, breakCur: 0, brokenTurns: 0,
      chargeSkill: "震脉冲击", chargeMul: 1.85, normalSkill: "重击",
      patternIdx: 0, rewardExp: Math.round(cb * 0.90), rewardEss: Math.max(5, Math.round(14 + lv * 4)), rewardStones: Math.max(8, Math.round(14 + lv * 3))
    };
  },

  makeBossFromScale(lv, name, elem, weak, hpMul, atkMul, chargeMul, normalSkill, chargeSkill, breakMax, dropFlame) {
    const A = BMYL.Constants.getA(lv);
    const cb = BMYL.Constants.getCultBase(lv);
    // v5.0 圣经基准：统一压平旧版 38×A 刮痧血牛，Boss 稳定在 14–18×A（同境约 6–8 回合酣战！）
    const normHpMul = Math.max(12, Math.min(18.5, Math.round(hpMul * 0.52 * 10) / 10));
    const normAtkMul = Math.max(1.35, Math.min(2.05, Math.round(atkMul * 1.25 * 100) / 100));
    return {
      id: "boss_" + lv + "_" + name, name, lv, elem, weak, resist: elem, isBoss: true,
      hpMax: Math.round(A * normHpMul), hp: Math.round(A * normHpMul),
      def: Math.round(A * 0.65), mdef: Math.round(A * 0.58),
      atk: Math.round(A * normAtkMul), spd: Math.round(A * 0.85),
      breakMax, breakCur: 0, brokenTurns: 0,
      normalSkill, chargeSkill, chargeMul: Math.min(2.2, chargeMul),
      recordSkill: { name: chargeSkill, mul: 1.85, elem },
      patternIdx: 0, rewardExp: Math.round(cb * 2.4), rewardEss: Math.max(10, Math.round(18 + lv * 6)), rewardStones: Math.max(18, Math.round(25 + lv * 5)),
      dropFlame: dropFlame || null
    };
  },

  PRESETS: {
    boss_badger: () => [BMYL.Enemies.makeBossFromScale(2, "蚀纹獾王", "土", "木", 9.5, 0.72, 1.45, "蚀爪", "裂地扑", 3)],
    boss_root_puppet: () => [BMYL.Enemies.makeBossFromScale(6, "蚀根傀", "土", "金", 16, 0.95, 1.85, "根击", "根刺爆", 4)],
    boss_wenren_ch5: () => [{
      id: "wenren5", name: "闻人镜（清序使）", lv: 10, elem: "金", weak: "火", resist: "金",
      isBoss: true, isSuppressor: true, surviveTurns: 3,
      hpMax: 99999, hp: 99999, def: 999, mdef: 999, atk: 90, spd: 28,
      breakMax: 6, breakCur: 0, brokenTurns: 0,
      normalSkill: "序印·斩", chargeSkill: "序印·镇", chargeMul: 1.8,
      patternIdx: 0, rewardExp: 320, rewardEss: 24
    }],
    mob_danxia_wave: () => [
      BMYL.Enemies.makeMob("人界", 12, "蚀雾灰狼·甲", "蚀", "火"),
      BMYL.Enemies.makeMob("人界", 12, "蚀雾灰狼·乙", "蚀", "火"),
      BMYL.Enemies.makeMob("人界", 12, "蚀雾灰狼·丙", "蚀", "木")
    ],
    boss_flame_tapir: () => [BMYL.Enemies.makeBossFromScale(18, "噬焰貘", "火", "水", 20, 1.15, 2.1, "焰爪", "吞焰", 5)],
    boss_moon_hound: () => [BMYL.Enemies.makeBossFromScale(26, "吞月犴", "土", "木", 26, 1.3, 2.4, "月蚀爪", "狂月冲击", 5)],
    boss_thousand_hand_remnant: () => [BMYL.Enemies.makeBossFromScale(30, "蚀傀·千手残相", "金", "火", 28, 1.25, 2.4, "铁臂扫", "千手压", 6)],
    boss_wenren_ch10: () => [BMYL.Enemies.makeBossFromScale(41, "闻人镜·升仙台", "金", "火", 28, 1.38, 2.5, "序剑", "序印·裁", 5)],
    boss_whale_shade: () => [BMYL.Enemies.makeBossFromScale(48, "沉钟鲸煞", "水", "土", 28, 1.38, 2.4, "浊浪", "沉钟鲸吟", 5)],
    boss_ink_flood_dragon: () => [BMYL.Enemies.makeBossFromScale(52, "墨鳞蛟", "水", "雷", 28, 1.42, 2.5, "蛟尾", "墨潮破甲", 5)],
    boss_thousand_hand_puppet: () => [BMYL.Enemies.makeBossFromScale(56, "千手傩·器傀", "金", "雷", 30, 1.4, 2.6, "傀刃", "界壁重锤", 6)],
    mob_lingdu_siege: () => [
      BMYL.Enemies.makeElite(58, "衡光台舰卫", "金", "火"),
      BMYL.Enemies.makeMob("上域", 56, "清序器兵·甲", "金", "雷"),
      BMYL.Enemies.makeMob("上域", 56, "清序器兵·乙", "金", "雷")
    ],
    boss_broken_mountain: () => [BMYL.Enemies.makeBossFromScale(63, "蚀化神将·断岳", "土", "木", 30, 1.45, 2.6, "裂山戟", "神荒塌", 6)],
    boss_tanmu: () => [BMYL.Enemies.makeBossFromScale(67, "蚀化檀母", "蚀", "净", 30, 1.4, 2.5, "怨根抽", "无明业火", 5)],
    boss_hengjun_1: () => [BMYL.Enemies.makeBossFromScale(78, "衡钧·天序真人（初战）", "金", "归元", 32, 1.5, 2.7, "序律斩", "万剑归序", 6)],
    boss_alchemy_golem: () => [BMYL.Enemies.makeBossFromScale(84, "万炉殿主·炼界丹傀", "火", "水", 32, 1.5, 2.7, "丹炉砸", "炼界业火", 6)],
    boss_wuxiang_shadow: () => [BMYL.Enemies.makeBossFromScale(86, "外寂之喉·无相影", "蚀", "净", 32, 1.52, 2.8, "寂影袭", "无明浪潮", 6)],
    boss_hengjun_final: () => [BMYL.Enemies.makeBossFromScale(87, "衡钧·天序真人（终战）", "金", "归元", 36, 1.58, 2.8, "天序剑", "序律崩天", 6)],
    boss_wuxiang_final: () => [BMYL.Enemies.makeBossFromScale(89, "外寂·无相（终局）", "蚀", "归元", 38, 1.62, 2.9, "千面照影", "废料洪流", 6)],
    // 三场隐藏源火 Boss
    boss_hidden_vermilion: () => [BMYL.Enemies.makeBossFromScale(63, "离巢火傀（南明离火）", "火", "水", 25, 1.4, 2.4, "离羽", "朱明烈焰", 5, "HY-09")],
    boss_hidden_sun: () => [BMYL.Enemies.makeBossFromScale(84, "日炉金乌傀（太阳真火）", "火", "水", 25, 1.45, 2.5, "金乌爪", "大日熔炉", 5, "HY-10")],
    boss_hidden_moon: () => [BMYL.Enemies.makeBossFromScale(86, "望舒影兽（太阴真火）", "冰", "火", 25, 1.4, 2.4, "月蚀爪", "太阴凝渊", 5, "HY-11")],
    // 卷三~八新增 Boss（夺舍老怪 / 幽冥 / 伪仙尊 / 晦天神帝）
    boss_seize_master: () => [BMYL.Enemies.makeBossFromScale(66, "夺舍老祖·阴玄子", "蚀", "净", 26, 1.35, 2.5, "锁魂指", "夺舍融魂", 5)],
    boss_hell_judge: () => [BMYL.Enemies.makeBossFromScale(80, "幽冥假判官（被篡改）", "蚀", "归元", 27, 1.4, 2.5, "生死钩", "勾魂簿压", 5)],
    boss_thunder_trib: () => [BMYL.Enemies.makeBossFromScale(88, "九九雷部天劫化身", "雷", "土", 28, 1.42, 2.6, "紫宵雷", "灭世九雷", 5)],
    boss_jailer_xian: () => [BMYL.Enemies.makeBossFromScale(116, "炼丹牢狱典狱仙将", "火", "水", 28, 1.4, 2.5, "锁仙链", "炼仙业焰", 5)],
    boss_wenren_xian: () => [BMYL.Enemies.makeBossFromScale(128, "闻人镜（试心死斗）", "金", "归元", 26, 1.35, 2.4, "序剑", "封序印", 5)],
    boss_gate_kings: () => [BMYL.Enemies.makeBossFromScale(152, "南天门叛守天王", "金", "火", 30, 1.45, 2.6, "魔音劈", "镇天巨伞", 6)],
    boss_fake_xiandi: () => [BMYL.Enemies.makeBossFromScale(162, "蚀天伪仙尊", "蚀", "归元", 34, 1.5, 2.7, "序律剑域", "炼界魔傀", 6)],
    boss_god_general: () => [BMYL.Enemies.makeBossFromScale(216, "晦天神庭·至高神将", "雷", "净", 32, 1.48, 2.6, "神罚矛", "崩界雷狱", 6)],
    boss_huitian_final: () => [BMYL.Enemies.makeBossFromScale(234, "晦天神帝 · 蚀天魔祖", "蚀", "归元", 38, 1.58, 2.9, "千面照影", "废界洪流", 6)]
  },

  makeExploreEncounter(loc, playerLv = 2) {
    const lv = Math.max(1, Math.min(BMYL.Constants.MAX_LEVEL, playerLv + (loc.danger >= 4 ? 1 : 0)));
    const elems = ["金", "木", "水", "火", "土", "蚀"];
    const weaks = { "金": "火", "木": "金", "水": "土", "火": "水", "土": "木", "蚀": "火" };
    // 优先融入旧稿 39 种真实野生妖兽图鉴（按等级就近匹配！）
    const e39 = (BMYL.Compendium && BMYL.Compendium.enemies39) || [];
    const matched39 = e39.filter(x => !x.isBoss && Math.abs((x.lv || 1) - lv) <= 12);
    const names = {
      "人界": ["蚀雾灰狼", "野化赤獾", "荒山石傀", "流窜劫修"],
      "上域": ["蚀潮鳐奴", "浮海铁蟹", "林间影狐", "衡光哨傀"],
      "神界": ["神荒残甲", "界缝蚀兽", "汲灵石傀", "叛逃金卫"],
      "仙界": ["天宫巡傀", "纯度劫影", "废丹火灵", "执序剑修"],
      "归墟": ["无名蚀影", "碎器残灵", "寂海游魂", "废料凝体"]
    };
    const pool = names[loc.realm] || names["人界"];
    const count = loc.danger >= 4 ? 3 : 2;
    const mobs = [];
    for (let i = 0; i < count; i++) {
      if (matched39.length && Math.random() < 0.7) {
        const pick = matched39[Math.floor(Math.random() * matched39.length)];
        const e = elems.includes(pick.elem) ? pick.elem : elems[(i + loc.danger) % elems.length];
        mobs.push(BMYL.Enemies.makeMob(loc.realm, Math.max(1, lv - (i === 0 ? 0 : 1)), pick.name, e, weaks[e] || "火"));
      } else {
        const e = elems[(i + loc.danger) % elems.length];
        mobs.push(BMYL.Enemies.makeMob(loc.realm, Math.max(1, lv - (i === 0 ? 0 : 1)), pool[(i + Math.floor(Math.random() * pool.length)) % pool.length], e, weaks[e]));
      }
    }
    return mobs;
  }
};
