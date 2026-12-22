/* 纯函数引擎 v6.0：三界27境×9层=243级曲线 · 六维三账 · 伤害三分 · 守恒断言 */
window.BMYL = window.BMYL || {};

BMYL.Math = {
  getA(lv) { return BMYL.Constants.getA(lv); },
  getExpNext(lv) { return BMYL.Constants.getExpNext(lv); },

  getRealm(lv) {
    return BMYL.Constants.REALMS.find(r => lv >= r.minLv && lv <= r.maxLv) || BMYL.Constants.REALMS[0];
  },

  getRealmLabel(lv) {
    if (lv >= 243) return "创世神九层·圆满";
    const r = this.getRealm(lv);
    if (lv <= 0) return "凡人";
    const sub = ((lv - r.minLv) % 9) + 1;
    const cn = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"][sub] || `${sub}`;
    return `${r.name}${cn}层`;
  },

  // 灵宠三阶进化真实加成汇总（0=灵宠 1=仙兽 2=仙宠终态）
  getPetBonuses(s) {
    const out = { dropPct: 0, healPct: 0, spdPct: 0, defPct: 0, shiBonus: 0, yearPct: 0, firePct: 0, atkPct: 0 };
    const stgMap = s.petEvoStage || {};
    (s.pets || []).forEach(pid => {
      const m = [1.0, 1.5, 2.2][Math.min(2, stgMap[pid] || 0)];
      if (pid === "CH-01") out.dropPct += 0.15 * m;
      if (pid === "CH-02") out.healPct += 0.10 * m;
      if (pid === "CH-03") out.spdPct  += 0.10 * m;
      if (pid === "CH-04") out.defPct  += 0.10 * m;
      if (pid === "CH-05") out.shiBonus += Math.round(6 * m);
      if (pid === "CH-06") out.yearPct += 0.10 * m;
      if (pid === "CH-07") out.firePct += 0.10 * m;
      if (pid === "CH-08") out.atkPct  += 0.10 * m;
    });
    return out;
  },

  // 已装配心法与法宝真实加成汇总（打通 coreTechniques19 / coreTreasures12 / FORGE_RECIPES）
  getGearBonuses(s) {
    let atkAdd = 0, defAdd = 0, hpAdd = 0, shiAdd = 0, spdAdd = 0, convBonus = 0;
    const eqList = s.equippedTreasures || [];
    const trPool = (BMYL.Compendium && BMYL.Compendium.coreTreasures12) || [];
    const fPool = BMYL.Constants.FORGE_RECIPES || [];
    const tierMap = { "凡器": 1, "一品法宝": 1, "二品法宝": 2, "三品法宝": 3, "四品法宝": 4, "五品法宝": 5, "六品法宝": 6, "七品法宝": 7, "八品法宝": 8, "九品法宝": 9, "仙器": 8, "神器": 9 };
    eqList.forEach(id => {
      const t = trPool.find(x => x.id === id);
      const f = fPool.find(x => x.id === id || x.outId === id);
      const rawTier = (t && (t.rank || t.tier)) || (f && f.tier) || 1;
      const tier = typeof rawTier === "number" ? rawTier : (tierMap[rawTier] || 1);
      const scale = Math.max(1, tier) * 6;
      atkAdd += scale * 1.4;
      defAdd += scale * 1.1;
      hpAdd += scale * 8;
      if (t && t.elem === "雷") spdAdd += scale * 0.8;
      if (t && (t.elem === "净" || t.elem === "水")) shiAdd += scale * 0.9;
    });
    const tPool = (BMYL.Compendium && BMYL.Compendium.coreTechniques19) || [];
    const tech = tPool.find(x => x.id === s.equippedTech);
    if (tech) {
      const tRank = tech.rank || tech.tier || 1;
      convBonus = Math.min(0.95, 0.06 * tRank);
      shiAdd += tRank * 3;
      atkAdd += tRank * 2;
    }
    return { atkAdd: Math.round(atkAdd), defAdd: Math.round(defAdd), hpAdd: Math.round(hpAdd), shiAdd: Math.round(shiAdd), spdAdd: Math.round(spdAdd), convBonus };
  },

  // 香火反哺修炼倍率（03/04 号圣经 + 宗门香火流派加成 +15%！）
  getIncenseMul(s) {
    const inc = (s.sect && s.sect.incense) || 0;
    const spiritLv = (s.sect && s.sect.spiritLv) || 1;
    if (inc <= 0) return 1.0;
    const styleMul = s.playstyle === "sect" ? 1.15 : 1.0;
    return +((1.0 + Math.log(1 + inc / 100) * (0.12 + spiritLv * 0.08)) * styleMul).toFixed(2);
  },

  getStdBody(lv) { return lv <= 0 ? 10 : this.getA(lv) * 2; },

  calcStats(s) {
    const b = s.body;
    const lv = s.level;
    const A = this.getA(lv);
    const gear = this.getGearBonuses(s);
    const pet = this.getPetBonuses(s);
    const bodyMul = s.playstyle === "body" ? 1.10 : 1.0;
    // v5.0 统一圣经基准：stdBody = 2A → 裸装 HP=12A / ATK=1.6A / DEF=0.7A / QI=10A+20
    const li = Math.round((0.48 * b.筋骨 + 0.32 * b.丹田 + gear.atkAdd) * (1 + pet.atkPct) * bodyMul);
    const yu = Math.round((0.35 * b.筋骨 + gear.defAdd) * (1 + pet.defPct) * bodyMul);
    const zai = Math.round(0.30 * b.丹田 + 0.20 * b.经脉);
    const su = Math.round((0.25 * b.筋骨 + 0.25 * b.神魂 + gear.spdAdd) * (1 + pet.spdPct));
    const shi = Math.round(0.35 * b.神魂 + gear.shiAdd + pet.shiBonus);
    const lingfang = Math.round(0.25 * b.丹田 + 0.12 * b.神魂 + gear.defAdd * 0.5);
    const wu = Math.round(Math.min(100, 25 + 50 * s.root.purity + 0.2 * (b.神魂 / Math.max(1, A / 10)) + (s.insightBonus || 0)));

    const hpMax = Math.max(72, Math.round((6 * b.筋骨 + gear.hpAdd) * bodyMul));
    const qiMax = lv <= 0 ? 0 : Math.round(10 * zai + 20);
    const safeLoad = Math.max(40, Math.round(10 * zai));
    const loadPct = safeLoad > 0 ? Math.round((s.load / safeLoad) * 100) : 0;

    let loadState = "normal", loadLabel = "稳定";
    if (loadPct >= 120) { loadState = "burst"; loadLabel = "爆体"; }
    else if (loadPct >= 100) { loadState = "overload"; loadLabel = "过载"; }
    else if (loadPct >= 80) { loadState = "pressure"; loadLabel = "灵压"; }

    return { A, li, yu, zai, su, shi, lingfang, wu, hpMax, qiMax, safeLoad, loadPct, loadState, loadLabel };
  },

  growBodyOnLevelUp(s, oldLv, newLv) {
    const oldStd = this.getStdBody(oldLv);
    const newStd = this.getStdBody(newLv);
    const delta = Math.max(2, newStd - oldStd);
    // 突破大境界时四维至少同步跃升至新境界基准值 newStd（真实 ×2.3 质变！）
    const crossedRealm = BMYL.Constants.getRealmIndex(newLv) > BMYL.Constants.getRealmIndex(oldLv);
    ["筋骨", "经脉", "丹田", "神魂"].forEach(k => {
      if (crossedRealm) {
        const bonus = Math.max(0, s.body[k] - oldStd);
        s.body[k] = Math.round(newStd + bonus * 1.15);
      } else {
        s.body[k] = Math.max(newStd, s.body[k] + delta);
      }
    });
  },

  getAgeBand(age, lifeMax) {
    const ratio = lifeMax > 0 ? age / lifeMax : 0;
    if (ratio >= 1) return { name: "大限", cultMul: 0, bodyMul: 0, cls: "danger" };
    if (ratio >= 0.85) return { name: "衰年", cultMul: 0.5, bodyMul: 0.5, cls: "danger" };
    if (ratio >= 0.65) return { name: "暮年", cultMul: 0.8, bodyMul: 0.7, cls: "warn" };
    if (ratio >= 0.40) return { name: "盛年", cultMul: 1.0, bodyMul: 1.0, cls: "" };
    if (age < 16 || ratio < 0.10) return { name: "少年", cultMul: 1.0, bodyMul: 0.8, cls: "" };
    return { name: "青壮", cultMul: 1.0, bodyMul: 1.1, cls: "" };
  },

  // 每 10 天修速（带容量上限封顶与界域环境规则）
  calcCultSpeed(s) {
    const loc = BMYL.Constants.LOCATIONS.find(l => l.id === s.location) || BMYL.Constants.LOCATIONS[0];
    const st = this.calcStats(s);
    const band = this.getAgeBand(s.age, s.lifespan.max);
    if (band.cultMul === 0) return { value: 0, capped: false, cap: 60 };

    let conc = loc.qi;
    if (s.estate.unlocked) {
      const arrLv = s.estate.facilities.array || 0;
      if (arrLv === 1) conc *= 1.15;
      else if (arrLv === 2) conc *= 1.30;
      else if (arrLv >= 3) conc *= 1.50;
    }
    const tideMul = s.world.tide === "大年" ? 1.3 : s.world.tide === "小年" ? 0.7 : 1.0;
    conc *= tideMul;

    const rootTier = BMYL.Constants.ROOT_TIERS.find(r => r.key === s.root.tierKey) || BMYL.Constants.ROOT_TIERS[4];
    let rootEff = rootTier.eff;
    if (s.root.tierKey !== "wu" && !s.root.harmonized) rootEff *= rootTier.conflict;

    const gear = this.getGearBonuses(s);
    const psObj = (BMYL.Playstyles || []).find(p => p.key === s.playstyle);
    const styleExpMul = psObj ? (psObj.expMul || 1.0) : 1.0;
    const techMul = (s.techConv || 0.66) + gear.convBonus;
    const control = Math.max(0.8, Math.min(1.2, 0.85 + st.shi / (4 * Math.max(1, st.A))));
    const moodMul = s.status.heartDemon >= 50 ? 0.65 : s.status.heartDemon >= 25 ? 0.85 : 1.0;
    const resMul = Math.min(1.5, 1.0 + (s.buffs.expBonus || 0));

    const expNext = this.getExpNext(s.level);
    let bottle = 1.0;
    if (s.level > 0 && expNext > 0 && s.exp >= expNext) {
      bottle = BMYL.Constants.TRIAL_GATES[s.level] ? 0.1 : 0.6;
    }

    let envPenalty = 1.0;
    if (loc.realm === "神界" && s.level < 163) envPenalty = 0.8;
    if (loc.realm === "仙界" && s.level < 82 && !s.root.harmonized) envPenalty = 0.7;
    if (loc.realm === "归墟" && !s.spirits.includes("xulian")) envPenalty = 0.5;

    // 炉中界静修微加成 + 香火愿力反哺修炼 + 已布阵法永久增幅
    const insideBonus = (s.furnace && s.furnace.insideWorld) ? 1.25 : 1.0;
    const incenseMul = this.getIncenseMul(s);
    const formBonus = (s.activeFormations || []).reduce((acc, zid) => {
      const f = (BMYL.Catalog.FORMATIONS || []).find(x => x.id === zid);
      return acc + (f ? (f.cultBonus || 0.05) : 0);
    }, 1.0);

    // v5.0 统一量纲：修炼基数严格挂钩 getCultBase(lv)，彻底消除后期 17,385 次点击灾难！
    const scaleBase = BMYL.Constants.getCultBase(s.level);
    const raw = scaleBase * conc * rootEff * techMul * control * moodMul * resMul * band.cultMul * bottle * envPenalty * insideBonus * incenseMul * formBonus * styleExpMul;
    const capObj = BMYL.Constants.CAPACITIES.find(c => c.key === s.root.capKey) || BMYL.Constants.CAPACITIES[1];
    const cap = Math.round(scaleBase * Math.max(1.8, capObj.mul * 2.2));
    const value = Math.max(15, Math.round(Math.min(raw, cap)));
    return { value, raw: Math.round(raw), cap, capped: raw > cap };
  },

  calcDamage(atkVal, skillMul, defVal, opts = {}) {
    let O = atkVal * skillMul;
    if (opts.elemMul) O *= opts.elemMul;
    if (opts.pressure) O *= 1.10;
    if (opts.realmAtkMul) O *= opts.realmAtkMul;
    if (opts.extraMul) O *= opts.extraMul;

    const F = Math.max(1, defVal);
    const ratio = O / F;
    let tier = "edge", dmg = 0, addBreak = 0;

    if (ratio < 0.85) { tier = "blocked"; dmg = O * 0.35; }
    else if (ratio < 1.8) { tier = "edge"; dmg = O - 0.35 * F; if (opts.isWeak) addBreak = 1; }
    else { tier = "pierce"; dmg = (O - 0.25 * F) * 1.12; addBreak = opts.isWeak ? 2 : 1; }

    if (opts.isBroken) dmg *= 1.40;
    if (opts.isGuarding) dmg *= 0.50;
    if (opts.realmTakenMul) dmg *= opts.realmTakenMul;
    dmg *= (0.96 + Math.random() * 0.08);
    dmg = Math.max(1, Math.round(dmg));
    return { dmg, tier, addBreak, tierLabel: tier === "pierce" ? "击穿" : tier === "blocked" ? "未破防" : "破防" };
  },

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
    if (typeof s.exposure === "number") s.exposure = Math.max(0, Math.min(100, Math.round(s.exposure)));
    if (s.laojun) s.laojun.soul = Math.max(0, Math.min(s.laojun.soulMax || 100, Math.round(s.laojun.soul)));
    return warns;
  }
};
