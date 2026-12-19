/* 纯函数引擎：v0.8 / v0.9 全部 P0 数学公式与守恒断言 */
window.BMYL = window.BMYL || {};

BMYL.Math = {
  getA(lv) {
    const t = BMYL.Constants.A_TABLE;
    if (lv <= 0) return 6;
    if (lv >= t.length) return t[t.length - 1];
    return t[lv];
  },

  getExpNext(lv) {
    const t = BMYL.Constants.EXP_TABLE;
    if (lv <= 0) return 60; // Lv0 凡人序章：感气→引气→开脉
    if (lv >= 60) return 0;
    return t[lv] || 0;
  },

  getRealm(lv) {
    return BMYL.Constants.REALMS.find(r => lv >= r.minLv && lv <= r.maxLv) || BMYL.Constants.REALMS[0];
  },

  getRealmLabel(lv) {
    const r = this.getRealm(lv);
    if (lv === 0) return "凡人";
    if (lv >= 1 && lv <= 9) return `引灵${["","一","二","三","四","五","六","七","八","九"][lv]}层`;
    if (lv === r.maxLv && r.maxLv > r.minLv) return `${r.name}圆满`;
    return `${r.name} · Lv${lv}`;
  },

  // 计算体魄标准值 b(L) = 2 * A(L)
  getStdBody(lv) {
    return lv <= 0 ? 10 : this.getA(lv) * 2;
  },

  // 从体魄四维派生六维与实战条（v0.8 1.3.2 & 1.3.3）
  calcStats(s) {
    const b = s.body;
    const lv = s.level;
    const A = this.getA(lv);
    const li = Math.round(0.30 * b.筋骨 + 0.20 * b.丹田);
    const yu = Math.round(0.30 * b.筋骨);
    const zai = Math.round(0.30 * b.丹田 + 0.20 * b.经脉);
    const su = Math.round(0.20 * b.筋骨 + 0.20 * b.神魂);
    const shi = Math.round(0.30 * b.神魂);
    const lingfang = Math.round(0.20 * b.丹田 + 0.10 * b.神魂);
    const wu = Math.round(Math.min(100, 25 + 50 * s.root.purity + 0.2 * b.神魂 + (s.insightBonus || 0)));

    const hpMax = Math.max(40, Math.round(6 * b.筋骨));
    const qiMax = lv <= 0 ? 0 : Math.round(10 * zai + 20);
    const safeLoad = Math.max(40, Math.round(10 * zai));
    const loadPct = safeLoad > 0 ? Math.round((s.load / safeLoad) * 100) : 0;

    let loadState = "normal";
    let loadLabel = "稳定";
    if (loadPct >= 120) { loadState = "burst"; loadLabel = "爆体"; }
    else if (loadPct >= 100) { loadState = "overload"; loadLabel = "过载"; }
    else if (loadPct >= 80) { loadState = "pressure"; loadLabel = "灵压"; }

    return { A, li, yu, zai, su, shi, lingfang, wu, hpMax, qiMax, safeLoad, loadPct, loadState, loadLabel };
  },

  // 升级时体魄四维自动增长并补至新标准
  growBodyOnLevelUp(s, oldLv, newLv) {
    const oldStd = this.getStdBody(oldLv);
    const newStd = this.getStdBody(newLv);
    const delta = Math.max(2, newStd - oldStd);
    ["筋骨", "经脉", "丹田", "神魂"].forEach(k => {
      s.body[k] = Math.max(newStd, s.body[k] + delta);
    });
  },

  // 年龄分段（v0.7 3.4）
  getAgeBand(age, lifeMax) {
    const ratio = lifeMax > 0 ? age / lifeMax : 0;
    if (ratio >= 1) return { name: "大限", cultMul: 0, bodyMul: 0, cls: "danger" };
    if (ratio >= 0.85) return { name: "衰年", cultMul: 0.5, bodyMul: 0.5, cls: "danger" };
    if (ratio >= 0.65) return { name: "暮年", cultMul: 0.8, bodyMul: 0.7, cls: "warn" };
    if (ratio >= 0.40) return { name: "盛年", cultMul: 1.0, bodyMul: 1.0, cls: "" };
    if (age < 16 || ratio < 0.10) return { name: "少年", cultMul: 1.0, bodyMul: 0.8, cls: "" };
    return { name: "青壮", cultMul: 1.0, bodyMul: 1.1, cls: "" };
  },

  // 当前修速（v0.8 P0-4：严格带容量上限封顶）
  calcCultSpeed(s, isRetreat = false) {
    const loc = BMYL.Constants.LOCATIONS.find(l => l.id === s.location) || BMYL.Constants.LOCATIONS[0];
    const st = this.calcStats(s);
    const band = this.getAgeBand(s.age, s.lifespan.max);
    if (band.cultMul === 0) return { value: 0, capped: false, cap: 60 };

    // 灵机浓度 + 聚灵阵
    let conc = loc.qi;
    if (s.estate.unlocked) {
      const arrLv = s.estate.facilities.array || 0;
      if (arrLv === 1) conc *= 1.15;
      else if (arrLv === 2) conc *= 1.30;
      else if (arrLv >= 3) conc *= 1.50;
    }
    const tideMul = s.world.tide === "大年" ? 1.3 : s.world.tide === "小年" ? 0.7 : 1.0;
    conc *= tideMul;

    // 灵根效率（若无脉则走旁路）
    const rootTier = BMYL.Constants.ROOT_TIERS.find(r => r.key === s.root.tierKey) || BMYL.Constants.ROOT_TIERS[4];
    let rootEff = rootTier.eff;
    if (s.root.tierKey !== "wu" && !s.root.harmonized) {
      rootEff *= rootTier.conflict;
    }

    // 功法转化
    const techMul = s.techConv || 0.66;
    // 掌控
    const control = Math.max(0.8, Math.min(1.2, 0.85 + st.shi / (4 * Math.max(1, st.A))));
    // 心境
    const moodMul = s.status.heartDemon >= 50 ? 0.65 : s.status.heartDemon >= 25 ? 0.85 : 1.0;
    // 资源（聚气丹 / 灵食 / 闭关）
    let resMul = 1.0 + (s.buffs.expBonus || 0);
    resMul = Math.min(1.5, resMul);
    if (isRetreat) resMul *= 1.3;

    // 瓶颈系数
    const expNext = this.getExpNext(s.level);
    let bottle = 1.0;
    if (s.level > 0 && expNext > 0 && s.exp >= expNext) {
      const isGate = [9, 15, 20, 24, 32, 38, 44, 50].includes(s.level);
      bottle = isGate ? 0.1 : 0.6;
    }

    // 仙界纯度压制 / 归墟无补给
    let envPenalty = 1.0;
    if (loc.realm === "神界" && s.level < 39) envPenalty = 0.8;
    if (loc.realm === "仙界" && s.level < 51 && !s.root.harmonized) envPenalty = 0.7;
    if (loc.realm === "归墟" && !s.spirits.includes("xulian")) envPenalty = 0.5;

    const raw = 60 * conc * rootEff * techMul * control * moodMul * resMul * band.cultMul * bottle * envPenalty;
    const capObj = BMYL.Constants.CAPACITIES.find(c => c.key === s.root.capKey) || BMYL.Constants.CAPACITIES[1];
    const cap = capObj.cap;
    const value = Math.max(4, Math.round(Math.min(raw, cap)));
    return { value, raw: Math.round(raw), cap, capped: raw > cap, conc, rootEff };
  },

  // 伤害三分判定（v0.8 2.2：未破防 / 破防边缘 / 击穿）
  calcDamage(atkVal, skillMul, defVal, opts = {}) {
    let O = atkVal * skillMul;
    if (opts.elemMul) O *= opts.elemMul;
    if (opts.pressure) O *= 1.10;
    if (opts.extraMul) O *= opts.extraMul;

    const F = Math.max(1, defVal);
    const ratio = O / F;
    let tier = "edge";
    let dmg = 0;
    let addBreak = 0;

    if (ratio < 0.8) {
      tier = "blocked";
      dmg = O * 0.35;
    } else if (ratio < 1.6) {
      tier = "edge";
      dmg = O - 0.5 * F;
      if (opts.isWeak) addBreak = 1;
    } else {
      tier = "pierce";
      dmg = (O - 0.25 * F) * 1.15;
      addBreak = opts.isWeak ? 2 : 1;
    }

    if (opts.isBroken) dmg *= 1.40;
    if (opts.isGuarding) dmg *= 0.50;
    // ±5% 轻微浮动
    dmg *= (0.96 + Math.random() * 0.08);
    dmg = Math.max(1, Math.round(dmg));
    return { dmg, tier, addBreak, tierLabel: tier === "pierce" ? "击穿" : tier === "blocked" ? "未破防" : "破防" };
  },

  // 守恒断言自检（v0.7 8.5）
  assertConservation(s) {
    const warns = [];
    if (s.status.pillToxin > 3) s.status.pillToxin = 3;
    if (s.status.pillToxin < 0) s.status.pillToxin = 0;
    if (s.status.heartDemon < 0) s.status.heartDemon = 0;
    if (s.status.heartDemon > 100) s.status.heartDemon = 100;
    if (s.load < 0) s.load = 0;
    const st = this.calcStats(s);
    if (s.load > st.safeLoad * 1.2) {
      s.load = Math.round(st.safeLoad * 1.15);
      warns.push("承载超限，触发爆体预警保护！");
    }
    if (s.furnace.wall > s.furnace.wallMax) s.furnace.wall = s.furnace.wallMax;
    if (s.furnace.wall < 0) s.furnace.wall = 0;
    s.estate.wall = s.furnace.wall;
    s.estate.wallMax = s.furnace.wallMax;
    if (s.estate.veinHealth < 20) s.estate.veinHealth = 20;
    if (s.estate.veinHealth > 100) s.estate.veinHealth = 100;
    return warns;
  }
};
