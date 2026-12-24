/* 状态 schema v2.0：精力制 / 按天历法 / 逐步解锁 / 药圃 / 炉铸 / 剧情队列 / 设置 / 自动存档 */
window.BMYL = window.BMYL || {};

BMYL.State = (function () {
  const SAVE_KEY = "BMYL_NEW_SAVE_V3";
  const LEGACY_KEY = "BMYL_NEW_LEGACY_V3";
  const SETTINGS_KEY = "BMYL_NEW_SETTINGS_V3";

  function weightedPick(list) {
    const total = list.reduce((a, b) => a + (b.weight || 1), 0);
    let r = Math.random() * total;
    for (const item of list) { r -= (item.weight || 1); if (r <= 0) return item; }
    return list[0];
  }

  function pickRootElements(tierKey) {
    const els = BMYL.Constants.ROOT_ELEMENTS;
    if (tierKey === "wu") return [];
    if (tierKey === "yi") return [BMYL.Constants.MUTANT_ELEMENTS[Math.floor(Math.random() * 5)]];
    if (tierKey === "tian" || tierKey === "shang") return [els[Math.floor(Math.random() * els.length)]];
    const count = tierKey === "zhongshang" ? 2 : tierKey === "zhong" ? 3 : 5;
    return els.slice().sort(() => Math.random() - 0.5).slice(0, count);
  }

  function getSettings() {
    try {
      const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
      return Object.assign({ textSpeed: "fast", autoSave: true }, s || {});
    } catch { return { textSpeed: "fast", autoSave: true }; }
  }

  function saveSettings(cfg) {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(cfg)); } catch {}
  }

  function getLegacy() {
    try { return JSON.parse(localStorage.getItem(LEGACY_KEY) || "null"); } catch { return null; }
  }

  function saveLegacy(pack) {
    try { localStorage.setItem(LEGACY_KEY, JSON.stringify(pack)); } catch {}
  }

  function createCanonState(customName = "李青风") {
    const playerName = (String(customName || "").trim() || "李青风").slice(0, 8);
    const s = {
      version: "3.0",
      mode: "canon",
      name: playerName,
      title: "青云宗 108 号杂役 · 守炉匠之后",
      age: 18,
      ageExact: 18,
      lifespan: { base: 120, bonus: 0, max: 120, lifePillUses: 0 },
      lifeSpeed: 1, // 0=暂停 1=正常实时流逝 5=五倍速
      level: 1,
      exp: 0,
      root: {
        tierKey: "xia",
        name: "五行驳脉（杂脉）",
        attrs: ["金", "木", "水", "火", "土"],
        purity: 0.45,
        capKey: "mid",
        harmonized: false
      },
      constitution: "逆序胚",
      originName: "青云宗杂役",
      hookName: "验脉之辱与丹炉殿破炉",
      body: { 筋骨: 20, 经脉: 20, 丹田: 20, 神魂: 20 },
      insightBonus: 0,
      hp: 120,
      qi: 120,
      load: 0,
      techName: "《青云养脉诀（残）》",
      techConv: 0.66,
      daoHeart: { 护: 1, 问: 1, 容: 1 },
      karma: { merit: 0, debt: 0 },
      status: { injury: null, injuryDays: 0, pillToxin: 0, heartDemon: 0, mood: 80 },
      buffs: { expBonus: 0, expBonusDays: 0 },

      // 大数值精力池（凡人100 → 炼气120 → 筑基160 → 金丹220 → …）
      ap: 120,
      apMax: 120,
      actionCount: 0,
      chapterActions: 0,

      // 货币与资源（开局杂役一穷二白，全靠采药/炼丹/任务/打怪循序获取！）
      stones: 5,
      ess: 0,
      wish: 0,
      sectContrib: 0,
      items: {
        "CAO-001": 2,
        "CAO-002": 1,
        "CAO-075": 2,
        "CAI-001": 1
      },
      forgedItems: [],

      // 玉简解锁的配方（开局仅掌握 3 张基础方 + 聚灵小阵，其余靠玉简参悟！）
      unlockedRecipes: ["DAN-001", "DAN-002", "FU-001", "ZH-01"],
      activeFormations: [],

      // 历法：统一按天/年（1年 = 120天）
      time: { totalDays: 0, seasonIdx: 0 },
      world: { tide: "平年", noEventStreak: 0 },
      location: "qingwu",

      // 逐步解锁（需求 05：开局只开采药与休整！）
      unlocks: ["herb", "rest"],

      // 多槽药圃（共 12 垄，开局启 2 垄，可随灵石与洞府逐步扩建；支持真实年份养成！）
      gardenUnlocked: 2,
      garden: Array.from({ length: 12 }, () => ({ cropId: null, daysLeft: 0, totalDays: 0, ashCount: 0, years: 0, dead: false })),

      // 宗门 / 家族具名弟子系统（招收/月俸/分工/派遣进限级秘境谷/忠诚叛逃）
      disciples: [],

      // 实时多轮拍卖竞价会话
      auctionBid: null,

      // 定时妖潮 / 劫修攻山
      nextWaveDay: 360,

      // 主线与剧情队列
      chapter: 1,
      chapterBossCleared: false,
      chapterTrialCleared: false,
      ended: false,
      endingKey: null,
      seenScenes: [],
      pendingScene: "prologue", // 开局先演《验脉之辱》

      // 财露值 / 盯梢值（0-100，高了招劫修截杀与黑吃黑）
      exposure: 0,
      reputation: 0,

      // 太上老君残魂（魂力条，0则沉睡；fedCount=养魂投丹次数，loreStage=已解锁天庭秘辛阶数1~5）
      laojun: { awake: false, soul: 0, soulMax: 100, sleeping: false, fedCount: 0, loreStage: 0, bodyParts: { root: false, bone: false, pill: false } },

      // 《五气归元轮转诀》主脉切换器（v2.3 招牌玩法）
      meridian: { mode: "balance", tempDays: 0 },

      // 卷一核心：百日交丹抵税之约（欠50下品灵石供奉，周衍故意逼交10枚一品回春丹抵税）
      pact: { active: false, name: "百日交丹之约", daysLeft: 100, targetItem: "DAN-001", targetQty: 10, resolved: false, outcome: null },

      // 极境神识 & 神念意境（卷二化凡悟道后凝成 domain）
      spiritAttack: { extremeUnlocked: false, domain: null, extremeWarnCount: 0, huafanDone: false },

      // 吞火进化主修已融化的火焰列表 & 丹师公会品阶（神念定品）
      // 百艺五道熟练度（灵植 / 炼丹 / 炼器 / 制符 / 布阵）
      mastery: { garden: 0, alchemy: 0, forge: 0, talisman: 0, formation: 0 },
      fusedFlames: [],
      alchemistRank: 0,
      danWenCount: 0,
      valleyRuns: {},

      // 多流派玩法 / 支线进度 / 真天劫与死因
      playstyle: "alchemy",
      claimedSideQuests: [],
      tribulation: null,
      diedCause: null,
      petEvoStage: {},
      ownedTechs: ["XG-01"],
      ownedTreasures: [],
      equippedTech: "XG-01",
      equippedTreasures: [],
      npcState: {},
      diplomacy: {
        danxia:   { name: "丹霞谷",   world: "人界", minCh: 6,  minLv: 11,  rel: 0,   allied: false, tradeCd: 0, raidCd: 0, desc: "人界炼丹大宗，盛产灵草与丹方" },
        tianxu:   { name: "天序院",   world: "人界", minCh: 10, minLv: 31,  rel: -20, allied: false, tradeCd: 0, raidCd: 0, desc: "巡查纯脉、收取供奉的冷面强宗" },
        wanqi:    { name: "万契林",   world: "上域", minCh: 13, minLv: 56,  rel: 10,  allied: false, tradeCd: 0, raidCd: 0, desc: "上域灵兽与归灵契修聚集的古老山门" },
        tiangong: { name: "天工阁",   world: "上域", minCh: 14, minLv: 60,  rel: 5,   allied: false, tradeCd: 0, raidCd: 0, desc: "上域炼器阵法绝艺宗门，善修古炉界钉" },
        huitian:  { name: "假天庭哨站", world: "神界", minCh: 31, minLv: 181, rel: -50, allied: false, tradeCd: 0, raidCd: 0, desc: "神界黑手前哨暗桩，踏入神界后方可讨伐" }
      },
      extraEventsDone: [],

      // 丹霞学院丹道大比状态 + 地火炼气塔/强榜/散仙状态
      danCompDone: false,
      pagodaBest: 0,
      arenaBeaten: [],
      isLooseImmortal: false,

      // 炉影淬丹防套娃标记（itemId -> true）
      recastMarks: {},

      furnace: {
        tierKey: "fan",
        seals: [],
        core: "war",
        wall: 100,
        wallMax: 100,
        temp: 30,
        insideWorld: false,
        recast: { itemId: null, daysLeft: 0, totalDays: 0, qtyOut: 0 },
        pages: [],
        recordedSkills: []
      },

      flames: [],
      spirits: [],
      // 同行者 4 阶段独立情缘 / 羁绊支线进度
      compStage: {},

      companions: [],
      pets: [],
      clues: [],
      techs: ["XG-01"],
      xiaoman: "unknown",
      encountersDone: [],
      eventsCooldown: {},

      estate: {
        unlocked: false,
        veinHealth: 100,
        turbidity: 0,
        fieldFert: 1,
        wall: 100,
        wallMax: 100,
        lastNet: 16.7,
        facilities: { array: 0, farm: 0, alchemy: 0, forge: 0, talisman: 0, body: 0, pet: 0, kitchen: 0, ledger: 0 }
      },

      sect: { unlocked: false, tierKey: "hut", members: 6, wallDur: 200, incense: 0, spiritLv: 1, role: "杂役" },
      logs: [],
      chronicle: []
    };

    const st = BMYL.Math.calcStats(s);
    s.hp = st.hpMax; s.qi = st.qiMax;
    addLog(s, "大雨初歇，108 号杂役木牌温热。先去采药或休整，静待丹炉殿的变局。", "epic");
    recordChronicle(s, "序幕", "天序院验脉判五行驳脉废籍，柳如烟撕婚书、周衍踢下高台。雨夜倒在青云宗门前，得柳阿婆收留。");
    return s;
  }

  function rollSandboxDraft(locked = {}) {
    const origins = BMYL.Constants.ORIGINS;
    const origin = locked.origin || origins[Math.floor(Math.random() * origins.length)];
    const rootTier = locked.rootTier || weightedPick(BMYL.Constants.ROOT_TIERS);
    const cap = locked.cap || weightedPick(BMYL.Constants.CAPACITIES);
    const consti = locked.consti || BMYL.Constants.CONSTITUTIONS[Math.floor(Math.random() * BMYL.Constants.CONSTITUTIONS.length)];
    const hook = locked.hook || BMYL.Constants.HOOKS[Math.floor(Math.random() * BMYL.Constants.HOOKS.length)];
    const attrs = pickRootElements(rootTier.key);
    const lifeBase = Math.round((60 + Math.floor(Math.random() * 21)) * (consti.lifeMul || 1) / 5) * 5;
    return { name: locked.name || "林尘", origin, rootTier, attrs, cap, consti, hook, lifeBase };
  }

  function createSandboxState(draft) {
    const s = createCanonState(draft.name);
    s.mode = "sandbox";
    s.name = (draft.name || "无名散修").trim().slice(0, 8);
    s.title = `${draft.origin.name} · 凡人入道`;
    s.age = 15;
    s.lifespan = { base: draft.lifeBase, bonus: 0, max: draft.lifeBase, lifePillUses: 0 };
    s.level = 0;
    s.exp = 0;
    s.ap = 100;
    s.apMax = 100;
    s.root = {
      tierKey: draft.rootTier.key,
      name: draft.rootTier.name,
      attrs: draft.attrs,
      purity: draft.rootTier.purity,
      capKey: draft.cap.key,
      harmonized: draft.rootTier.conflict >= 1
    };
    s.constitution = draft.consti.name;
    s.originName = draft.origin.name;
    s.hookName = draft.hook.name;
    s.body = { 筋骨: 10, 经脉: 10, 丹田: 10, 神魂: 10 };
    s.constiMod = draft.consti.bodyMod || {};
    s.daoHeart = { 护: 1 + (draft.origin.dao.护 || 0), 问: 1 + (draft.origin.dao.问 || 0), 容: 1 + (draft.origin.dao.容 || 0) };
    s.stones = draft.origin.stones;
    s.ess = 6;
    s.items = Object.assign({ "CAO-075": 2, "SHI-01": 1, "HUI-01": 1 }, draft.origin.items);
    s.unlocks = ["herb", "rest", "cultivate", "explore", "furnace", "alchemy", "forge", "body", "estate"];
    s.furnace.seals = ["jie", "dan", "tian"];
    s.pendingScene = null;
    s.logs = [];
    s.chronicle = [];

    const legacy = getLegacy();
    if (legacy) {
      s.insightBonus += 3;
      s.stones += Math.round((legacy.stones || 0) * 0.2);
      s.ess += Math.round((legacy.ess || 0) * 0.2);
      s.items["HUI-01"] = (s.items["HUI-01"] || 0) + 2;
      addLog(s, `前世遗泽觉醒：承袭「${legacy.name}」的两成资财、道源与悟性+3！`, "epic");
      recordChronicle(s, "传承", `承袭前世「${legacy.name}」遗泽。`);
    }

    const st = BMYL.Math.calcStats(s);
    s.hp = st.hpMax; s.qi = 0;
    addLog(s, `以【${draft.origin.name}】踏入此世，因「${draft.hook.name}」求道。吐纳满80修为即可开脉入炼气一层！`, "epic");
    recordChronicle(s, "出身", `${s.name}，${draft.origin.name}，${draft.rootTier.name}，体质「${draft.consti.name}」。`);
    return s;
  }

  function isUnlocked(s, key) {
    if (!s) return false;
    if (s.mode === "sandbox" && key !== "sect") return true;
    return s.unlocks.includes(key);
  }

  function unlock(s, key) {
    if (!s.unlocks.includes(key)) {
      s.unlocks.push(key);
      return true;
    }
    return false;
  }

  function addLog(s, text, cls = "") {
    const tag = `入道${BMYL.Constants.fmtTime(s.time.totalDays)}`;
    s.logs.unshift({ tag, text, cls });
    if (s.logs.length > 70) s.logs.pop();
  }

  function recordChronicle(s, kind, text) {
    s.chronicle.push({
      totalDays: s.time.totalDays,
      age: s.age,
      realm: BMYL.Math.getRealmLabel(s.level),
      kind,
      text
    });
  }

  function save(s, force = false) {
    if (!force && !getSettings().autoSave) return false;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); return true; } catch { return false; }
  }

  function migrate(s) {
    if (!s) return null;
    if (typeof s.exposure !== "number") s.exposure = 0;
    if (typeof s.reputation !== "number") s.reputation = 0;
    if (!s.laojun) s.laojun = { awake: s.chapter >= 2, soul: s.chapter >= 2 ? 80 : 0, soulMax: 100, sleeping: false, bodyParts: { root: false, bone: false, pill: false } };
    if (!s.pact) s.pact = { active: false, name: "百日交丹之约", daysLeft: 100, targetItem: "DAN-001", targetQty: 10, resolved: false, outcome: null };
    else if (s.pact.name === "三十日交丹之约") s.pact.name = "百日交丹之约";
    if (s.level >= 1 && s.level <= 9 && s.lifespan && s.lifespan.base === 100) {
      s.lifespan.base = 120;
      s.lifespan.max = 120 + (s.lifespan.bonus || 0);
    }
    if (!s.spiritAttack) s.spiritAttack = { extremeUnlocked: false, domain: null, extremeWarnCount: 0, huafanDone: false };
    if (typeof s.spiritAttack.huafanDone !== "boolean") s.spiritAttack.huafanDone = false;
    if (!s.mastery) s.mastery = { garden: 0, alchemy: 0, forge: 0, talisman: 0, formation: 0 };
    ["garden", "alchemy", "forge", "talisman", "formation"].forEach(k => {
      if (typeof s.mastery[k] !== "number") s.mastery[k] = 0;
    });
    if (!Array.isArray(s.fusedFlames)) s.fusedFlames = [];
    if (typeof s.alchemistRank !== "number") s.alchemistRank = 0;
    if (typeof s.danWenCount !== "number") s.danWenCount = 0;
    if (!s.valleyRuns) s.valleyRuns = {};
    if (typeof s.danCompDone !== "boolean") s.danCompDone = false;
    if (typeof s.pagodaBest !== "number") s.pagodaBest = 0;
    if (!Array.isArray(s.arenaBeaten)) s.arenaBeaten = [];
    if (typeof s.isLooseImmortal !== "boolean") s.isLooseImmortal = false;
    if (!s.recastMarks) s.recastMarks = {};
    if (typeof s.furnace.insideWorld !== "boolean") s.furnace.insideWorld = false;
    if (!s.furnace.recast) s.furnace.recast = { itemId: null, daysLeft: 0, totalDays: 0, qtyOut: 0 };
    if (typeof s.ageExact !== "number") s.ageExact = s.age || 18;
    if (typeof s.lifeSpeed !== "number") s.lifeSpeed = 1;
    if (!Array.isArray(s.unlockedRecipes)) s.unlockedRecipes = ["DAN-001", "DAN-002", "FU-001", "ZH-01"];
    if (!Array.isArray(s.activeFormations)) s.activeFormations = [];
    if (typeof s.gardenUnlocked !== "number") s.gardenUnlocked = Math.max(2, (s.garden || []).length);
    if (!Array.isArray(s.garden)) s.garden = [];
    while (s.garden.length < 12) s.garden.push({ cropId: null, daysLeft: 0, totalDays: 0, ashCount: 0, years: 0, dead: false });
    s.garden.forEach(p => { if (typeof p.years !== "number") p.years = 0; });
    if (!s.compStage) s.compStage = {};
    if (!Array.isArray(s.disciples)) s.disciples = [];
    if (typeof s.nextWaveDay !== "number") s.nextWaveDay = 360;
    if (!s.sect) s.sect = { unlocked: false, tierKey: "hut", members: 0, incense: 0, spiritLv: 1, role: "杂役" };
    if (typeof s.sect.incense !== "number") s.sect.incense = 0;
    if (typeof s.sect.spiritLv !== "number") s.sect.spiritLv = 1;
    if (!s.sect.role) s.sect.role = "杂役";
    if (!s.playstyle) s.playstyle = "alchemy";
    if (!Array.isArray(s.claimedSideQuests)) s.claimedSideQuests = [];
    if (typeof s.tribulation === "undefined") s.tribulation = null;
    if (typeof s.diedCause === "undefined") s.diedCause = null;
    if (!s.petEvoStage) s.petEvoStage = {};
    if (!s.equippedTech) s.equippedTech = "XG-01";
    if (!Array.isArray(s.equippedTreasures)) s.equippedTreasures = [];
    if (!Array.isArray(s.ownedTechs)) {
      s.ownedTechs = ["XG-01"];
      if (s.equippedTech && !s.ownedTechs.includes(s.equippedTech)) s.ownedTechs.push(s.equippedTech);
      if (s.chapter >= 2 && !s.ownedTechs.includes("XG-02")) s.ownedTechs.push("XG-02");
      if (s.chapter >= 4 && !s.ownedTechs.includes("XG-05")) s.ownedTechs.push("XG-05");
    }
    if (!Array.isArray(s.ownedTreasures)) s.ownedTreasures = [...(s.forgedItems || [])];
    if (!s.npcState) s.npcState = {};
    const defaultDip = {
      danxia:   { name: "丹霞谷",   world: "人界", minCh: 6,  minLv: 11,  rel: 0,   allied: false, tradeCd: 0, raidCd: 0, desc: "人界炼丹大宗，盛产灵草与丹方" },
      tianxu:   { name: "天序院",   world: "人界", minCh: 10, minLv: 31,  rel: -20, allied: false, tradeCd: 0, raidCd: 0, desc: "巡查纯脉、收取供奉的冷面强宗" },
      wanqi:    { name: "万契林",   world: "上域", minCh: 13, minLv: 56,  rel: 10,  allied: false, tradeCd: 0, raidCd: 0, desc: "上域灵兽与归灵契修聚集的古老山门" },
      tiangong: { name: "天工阁",   world: "上域", minCh: 14, minLv: 60,  rel: 5,   allied: false, tradeCd: 0, raidCd: 0, desc: "上域炼器阵法绝艺宗门，善修古炉界钉" },
      huitian:  { name: "假天庭哨站", world: "神界", minCh: 31, minLv: 181, rel: -50, allied: false, tradeCd: 0, raidCd: 0, desc: "神界黑手前哨暗桩，踏入神界后方可讨伐" }
    };
    if (!s.diplomacy) s.diplomacy = defaultDip;
    else {
      Object.entries(defaultDip).forEach(([k, def]) => {
        if (!s.diplomacy[k]) s.diplomacy[k] = Object.assign({}, def);
        else {
          s.diplomacy[k].world = def.world;
          s.diplomacy[k].minCh = def.minCh;
          s.diplomacy[k].minLv = def.minLv;
          s.diplomacy[k].desc = def.desc;
          if (typeof s.diplomacy[k].tradeCd !== "number") s.diplomacy[k].tradeCd = 0;
          if (typeof s.diplomacy[k].raidCd !== "number") s.diplomacy[k].raidCd = 0;
        }
      });
    }
    if (!s.laojun) s.laojun = { awake: false, soul: 0, soulMax: 100, sleeping: false, fedCount: 0, loreStage: 0, bodyParts: { root: false, bone: false, pill: false } };
    if (typeof s.laojun.fedCount !== "number") s.laojun.fedCount = 0;
    if (typeof s.laojun.loreStage !== "number") s.laojun.loreStage = 0;
    if (!s.meridian) s.meridian = { mode: "balance", tempDays: 0 };
    if (!s.craftedRecipes) s.craftedRecipes = {};
    // 迁移与动态同步大数值精力上限（旧版 1~12 小数值存档按比例平滑缩放至新精力池！）
    const targetApMax = BMYL.Constants.getApMax(s.level);
    if (s.apMax !== targetApMax) {
      const oldMax = Math.max(1, s.apMax || 1);
      if (oldMax < 50 && targetApMax >= 100) {
        const ratio = Math.max(0, Math.min(1, (s.ap ?? oldMax) / oldMax));
        s.ap = Math.round(targetApMax * ratio);
      } else if (s.ap > targetApMax) {
        s.ap = targetApMax;
      }
      s.apMax = targetApMax;
    }
    if (!Array.isArray(s.extraEventsDone)) s.extraEventsDone = [];
    // 对标《聚宝仙盆》铁律：旧档若低境强装了高品心法/法宝，自动暂封回储物（绝不删物品！）
    const maxTier = BMYL.Constants.getMaxTierForLevel(s.level);
    if (s.equippedTech && BMYL.Compendium && BMYL.Compendium.coreTechniques19) {
      const eqT = BMYL.Compendium.coreTechniques19.find(x => x.id === s.equippedTech);
      const eqRank = eqT ? Math.min(9, eqT.rank || 1) : 1;
      if (eqT && eqRank > maxTier) {
        const fallback = BMYL.Compendium.coreTechniques19
          .filter(x => (s.ownedTechs || []).includes(x.id) && Math.min(9, x.rank || 1) <= maxTier)
          .sort((a, b) => (b.rank || 1) - (a.rank || 1))[0];
        s.equippedTech = fallback ? fallback.id : null;
        s.techName = fallback ? fallback.name : "基础吐纳";
        addLog(s, `境界未至（当前限 ${maxTier} 品），高品心法【${eqT.name}】已暂封收存，待破境后再行主修。`, "warn");
      }
    }
    if (Array.isArray(s.equippedTreasures) && s.equippedTreasures.length > 0) {
      const kept = [];
      s.equippedTreasures.forEach(trId => {
        const fg = BMYL.Constants.FORGE_RECIPES.find(r => r.id === trId);
        const cp = BMYL.Compendium && (BMYL.Compendium.coreTreasures12 || []).find(t => t.id === trId);
        const rank = fg ? BMYL.Constants.getForgeRank(fg.tier) : cp ? (cp.rank || 1) : 1;
        if (rank <= maxTier) kept.push(trId);
        else addLog(s, `境界未至（当前限 ${maxTier} 品），【${(fg || cp || {}).name || trId}】已暂卸收存。`, "warn");
      });
      s.equippedTreasures = kept;
    }
    return s;
  }

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      return raw ? migrate(JSON.parse(raw)) : null;
    } catch { return null; }
  }

  function hasSave() { return !!localStorage.getItem(SAVE_KEY); }

  return {
    createCanonState, rollSandboxDraft, createSandboxState, migrate,
    isUnlocked, unlock, addLog, recordChronicle,
    save, load, hasSave, getLegacy, saveLegacy, getSettings, saveSettings
  };
})();
