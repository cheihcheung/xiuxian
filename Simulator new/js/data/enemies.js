/* 敌人模板、14 场主线 Boss、闻人镜压制战与 3 场隐藏源火 Boss（v0.8 & v0.9） */
window.BMYL = window.BMYL || {};

BMYL.Enemies = {
  // 按模板生成普通/精英怪
  makeMob(realmKey, lv, name, elem, weak) {
    const A = BMYL.Math.getA(lv);
    return {
      id: "mob_" + Math.random().toString(36).slice(2, 7),
      name, lv, elem, weak, resist: elem,
      isBoss: false,
      hpMax: Math.round(A * 2.9), hp: Math.round(A * 2.9),
      def: Math.round(A * 0.5), mdef: Math.round(A * 0.45),
      atk: Math.round(A * 1.0), spd: Math.round(A * 0.72),
      breakMax: 3, breakCur: 0, brokenTurns: 0,
      chargeSkill: "猛扑", chargeMul: 1.5, normalSkill: "撕咬",
      patternIdx: 0, rewardExp: Math.round(35 + lv * 14), rewardEss: Math.round(5 + lv * 2.5)
    };
  },

  makeElite(lv, name, elem, weak) {
    const A = BMYL.Math.getA(lv);
    return {
      id: "elite_" + Math.random().toString(36).slice(2, 7),
      name, lv, elem, weak, resist: elem,
      isBoss: false, isElite: true,
      hpMax: Math.round(A * 6.0), hp: Math.round(A * 6.0),
      def: Math.round(A * 0.65), mdef: Math.round(A * 0.60),
      atk: Math.round(A * 1.25), spd: Math.round(A * 0.8),
      breakMax: 4, breakCur: 0, brokenTurns: 0,
      chargeSkill: "震脉冲击", chargeMul: 2.0, normalSkill: "重击",
      patternIdx: 0, rewardExp: Math.round(80 + lv * 30), rewardEss: Math.round(14 + lv * 4.5)
    };
  },

  // 预设战斗遇敌组（按章节 / 剧情ID）
  PRESETS: {
    mob_field_rat: () => [
      BMYL.Enemies.makeMob("人界", 2, "蚀化田鼠·甲", "蚀", "火"),
      BMYL.Enemies.makeMob("人界", 2, "蚀化田鼠·乙", "蚀", "火")
    ],
    boss_badger: () => {
      const A = BMYL.Math.getA(4);
      return [{
        id: "badger", name: "蚀纹獾王", lv: 4, elem: "土", weak: "木", resist: "土", isBoss: true,
        hpMax: 416, hp: 416, def: 11, mdef: 10, atk: Math.round(A * 1.15), spd: 12,
        breakMax: 5, breakCur: 0, brokenTurns: 0,
        normalSkill: "蚀爪", chargeSkill: "裂地扑", chargeMul: 2.2,
        recordSkill: { name: "裂地扑", mul: 1.75, elem: "土" },
        patternIdx: 0, rewardExp: 140, rewardEss: 20, rewardStones: 10
      }];
    },
    boss_root_puppet: () => {
      const A = BMYL.Math.getA(8);
      return [{
        id: "root", name: "蚀根傀", lv: 8, elem: "土", weak: "金", resist: "木", isBoss: true,
        hpMax: 624, hp: 624, def: 17, mdef: 14, atk: Math.round(A * 1.2), spd: 18,
        breakMax: 5, breakCur: 0, brokenTurns: 0,
        normalSkill: "根击", chargeSkill: "根刺爆", chargeMul: 2.2,
        recordSkill: { name: "根刺爆", mul: 1.8, elem: "木" },
        patternIdx: 0, rewardExp: 170, rewardEss: 25, rewardStones: 16
      }];
    },
    // Ch5 闻人镜剧情压制战：撑过 3 回合即胜
    boss_wenren_ch5: () => [{
      id: "wenren5", name: "闻人镜（清序使）", lv: 9, elem: "金", weak: "火", resist: "金",
      isBoss: true, isSuppressor: true, surviveTurns: 3,
      hpMax: 99999, hp: 99999, def: 999, mdef: 999, atk: 120, spd: 28,
      breakMax: 6, breakCur: 0, brokenTurns: 0,
      normalSkill: "序印·斩", chargeSkill: "序印·镇", chargeMul: 1.8,
      patternIdx: 0, rewardExp: 180, rewardEss: 20
    }],
    mob_danxia_wave: () => [
      BMYL.Enemies.makeMob("人界", 11, "蚀雾灰狼·甲", "蚀", "火"),
      BMYL.Enemies.makeMob("人界", 11, "蚀雾灰狼·乙", "蚀", "火"),
      BMYL.Enemies.makeMob("人界", 11, "蚀雾灰狼·丙", "蚀", "木")
    ],
    boss_flame_tapir: () => {
      const A = BMYL.Math.getA(15);
      return [{
        id: "tapir", name: "噬焰貘", lv: 15, elem: "火", weak: "水", resist: "火", isBoss: true,
        hpMax: 1372, hp: 1372, def: 32, mdef: 27, atk: Math.round(A * 1.3), spd: 38,
        breakMax: 5, breakCur: 0, brokenTurns: 0,
        normalSkill: "焰爪", chargeSkill: "吞焰", chargeMul: 2.3,
        recordSkill: { name: "吞焰", mul: 1.85, elem: "火" },
        patternIdx: 0, rewardExp: 300, rewardEss: 45, rewardStones: 28
      }];
    },
    boss_moon_hound: () => [BMYL.Enemies.makeBossFromScale(19, "吞月犴", "土", "木", 28, 1.3, 2.5, "月蚀爪", "狂月冲击", 5)],
    boss_thousand_hand_remnant: () => [BMYL.Enemies.makeBossFromScale(21, "蚀傀·千手残相", "金", "火", 28, 1.25, 2.4, "铁臂扫", "千手压", 6)],
    boss_wenren_ch10: () => [BMYL.Enemies.makeBossFromScale(25, "闻人镜·升仙台", "金", "火", 30, 1.4, 2.5, "序剑", "序印·裁", 5)],
    boss_whale_shade: () => [BMYL.Enemies.makeBossFromScale(31, "沉钟鲸煞", "水", "土", 28, 1.4, 2.4, "浊浪", "沉钟鲸吟", 5)],
    boss_ink_flood_dragon: () => [BMYL.Enemies.makeBossFromScale(34, "墨鳞蛟", "水", "雷", 28, 1.45, 2.5, "蛟尾", "墨潮破甲", 5)],
    boss_thousand_hand_puppet: () => [BMYL.Enemies.makeBossFromScale(36, "千手傩·器傀", "金", "雷", 30, 1.4, 2.6, "傀刃", "界壁重锤", 6)],
    mob_lingdu_siege: () => [
      BMYL.Enemies.makeElite(37, "衡光台舰卫", "金", "火"),
      BMYL.Enemies.makeMob("灵界", 36, "清序器兵·甲", "金", "雷"),
      BMYL.Enemies.makeMob("灵界", 36, "清序器兵·乙", "金", "雷")
    ],
    boss_broken_mountain: () => [BMYL.Enemies.makeBossFromScale(41, "蚀化神将·断岳", "土", "木", 30, 1.5, 2.6, "裂山戟", "神荒塌", 6)],
    boss_tanmu: () => [BMYL.Enemies.makeBossFromScale(43, "蚀化檀母", "蚀", "净", 30, 1.4, 2.5, "怨根抽", "无明业火", 5)],
    boss_hengjun_1: () => [BMYL.Enemies.makeBossFromScale(49, "衡钧·天序真人（初战）", "金", "归元", 32, 1.5, 2.7, "序律斩", "万剑归序", 6)],
    boss_alchemy_golem: () => [BMYL.Enemies.makeBossFromScale(54, "万炉殿主·炼界丹傀", "火", "水", 32, 1.5, 2.7, "丹炉砸", "炼界业火", 6)],
    boss_wuxiang_shadow: () => [BMYL.Enemies.makeBossFromScale(56, "外寂之喉·无相影", "蚀", "净", 32, 1.55, 2.8, "寂影袭", "无明浪潮", 6)],
    boss_hengjun_final: () => [BMYL.Enemies.makeBossFromScale(57, "衡钧·天序真人（终战）", "金", "归元", 36, 1.6, 2.8, "天序剑", "序律崩天", 6)],
    boss_wuxiang_final: () => [BMYL.Enemies.makeBossFromScale(59, "外寂·无相（终局）", "蚀", "归元", 40, 1.65, 2.9, "千面照影", "废料洪流", 6)],

    // 三场隐藏源火 Boss（不卡主线）
    boss_hidden_vermilion: () => [BMYL.Enemies.makeBossFromScale(41, "离巢火傀（南明离火）", "火", "水", 25, 1.4, 2.4, "离羽", "朱明烈焰", 5, "HY-09")],
    boss_hidden_sun: () => [BMYL.Enemies.makeBossFromScale(54, "日炉金乌傀（太阳真火）", "火", "水", 25, 1.45, 2.5, "金乌爪", "大日熔炉", 5, "HY-10")],
    boss_hidden_moon: () => [BMYL.Enemies.makeBossFromScale(56, "望舒影兽（太阴真火）", "冰", "火", 25, 1.4, 2.4, "月蚀爪", "太阴凝渊", 5, "HY-11")]
  },

  makeBossFromScale(lv, name, elem, weak, hpMul, atkMul, chargeMul, normalSkill, chargeSkill, breakMax, dropFlame) {
    const A = BMYL.Math.getA(lv);
    return {
      id: "boss_" + lv + "_" + name, name, lv, elem, weak, resist: elem, isBoss: true,
      hpMax: Math.round(A * hpMul), hp: Math.round(A * hpMul),
      def: Math.round(A * 0.68), mdef: Math.round(A * 0.58),
      atk: Math.round(A * atkMul), spd: Math.round(A * 0.82),
      breakMax, breakCur: 0, brokenTurns: 0,
      normalSkill, chargeSkill, chargeMul,
      recordSkill: { name: chargeSkill, mul: 1.85, elem },
      patternIdx: 0, rewardExp: Math.round(A * 18), rewardEss: Math.round(A * 1.4), rewardStones: Math.round(A * 2),
      dropFlame: dropFlame || null
    };
  },

  // 根据地点随机生成探索遭遇
  makeExploreEncounter(loc) {
    const avgLv = Math.max(1, Math.min(60, Math.round(loc.unlockCh * 2.2)));
    const names = {
      "人界": ["蚀雾灰狼", "野化赤獾", "荒山石傀", "流窜山贼"],
      "灵界": ["蚀潮鳐奴", "浮海铁蟹", "林间影狐", "衡光哨傀"],
      "神界": ["神荒残甲", "界缝蚀兽", "汲灵石傀", "叛逃金卫"],
      "仙界": ["天宫巡傀", "纯度劫影", "废丹火灵", "执序剑修"],
      "归墟": ["无名蚀影", "碎器残灵", "寂海游魂", "废料凝体"]
    };
    const pool = names[loc.realm] || names["人界"];
    const elems = ["金", "木", "水", "火", "土", "蚀"];
    const weaks = { "金": "火", "木": "金", "水": "土", "火": "水", "土": "木", "蚀": "火" };
    const count = loc.danger >= 4 ? 3 : 2;
    const mobs = [];
    for (let i = 0; i < count; i++) {
      const e = elems[(i + loc.danger) % elems.length];
      mobs.push(BMYL.Enemies.makeMob(loc.realm, Math.max(1, avgLv - (i === 0 ? 0 : 1)), pool[(i + Math.floor(Math.random() * pool.length)) % pool.length], e, weaks[e]));
    }
    return mobs;
  }
};
