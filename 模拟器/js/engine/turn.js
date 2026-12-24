/* 核心回合引擎 v2.0：精力 2/2 驱动 · 10天/年历法 · 快进 · 墙角药圃 · 炉铸炼器 · 逐步解锁 */
window.BMYL = window.BMYL || {};

BMYL.Turn = (function () {
  // 百艺熟练度结算（种药/炼丹/炼器/制符/布阵）：升级阶位并永久增强对应产出/属性！
  function addMastery(s, key, amount) {
    if (!s.mastery) s.mastery = { garden: 0, alchemy: 0, forge: 0, talisman: 0, formation: 0 };
    const def = (BMYL.Constants.SKILL_MASTERY_DEFS || []).find(d => d.key === key);
    const label = def ? def.name : key;
    const beforeXp = s.mastery[key] || 0;
    const beforeRank = BMYL.Constants.getMasteryRank(beforeXp);
    const gain = Math.max(1, Math.round(amount || 0));
    s.mastery[key] = beforeXp + gain;
    const afterRank = BMYL.Constants.getMasteryRank(s.mastery[key]);
    if (afterRank.idx > beforeRank.idx) {
      BMYL.State.addLog(s, `百艺精进！【${label}】熟练度突破至【${afterRank.name}】（${def ? def.bonusDesc : "效果"} +${afterRank.bonusPct}%）！`, "epic");
      return `${label}熟练+${gain}（晋升${afterRank.name}！）`;
    }
    return `${label}熟练+${gain}（${afterRank.name} ${afterRank.xp}${afterRank.isMax ? "·满" : `/${afterRank.nextXp}`}）`;
  }

  function applyEffect(s, eff) {
    if (!eff) return [];
    const notes = [];
    const st = BMYL.Math.calcStats(s);
    if (eff.exp) { s.exp += eff.exp; notes.push(`修为+${eff.exp}`); }
    if (eff.stones) { s.stones = Math.max(0, s.stones + eff.stones); notes.push(`${BMYL.Constants.getCurrencyName(s.level)}${eff.stones > 0 ? "+" : ""}${eff.stones}`); }
    if (eff.ess) { s.ess = Math.max(0, s.ess + eff.ess); notes.push(`道源${eff.ess > 0 ? "+" : ""}${eff.ess}`); }
    if (eff.wish) { s.wish = Math.max(0, s.wish + eff.wish); notes.push(`灵愿+${eff.wish}`); }
    if (eff.sectContrib) { s.sectContrib += eff.sectContrib; notes.push(`炉勋+${eff.sectContrib}`); }
    if (eff.merit) { s.karma.merit += eff.merit; notes.push(`功德+${eff.merit}`); }
    if (eff.debt) { s.karma.debt += eff.debt; notes.push(`业力+${eff.debt}`); }
    if (eff.insight) { s.insightBonus = Math.min(20, (s.insightBonus || 0) + eff.insight); notes.push(`悟性+${eff.insight}`); }
    if (eff.mood) { s.status.mood = Math.max(0, Math.min(100, s.status.mood + eff.mood)); }
    if (eff.demon) { s.status.heartDemon = Math.max(0, Math.min(100, s.status.heartDemon + eff.demon)); notes.push(`心魔${eff.demon > 0 ? "+" : ""}${eff.demon}`); }
    if (eff.toxin) { s.status.pillToxin = Math.max(0, Math.min(3, +(s.status.pillToxin + eff.toxin).toFixed(1))); notes.push(`丹毒${eff.toxin > 0 ? "+" : ""}${eff.toxin}`); }
    if (eff.loadPct) { s.load = Math.max(0, Math.round(s.load + st.safeLoad * eff.loadPct)); }
    if (eff.loadFlat) { s.load = Math.max(0, s.load + eff.loadFlat); }
    if (eff.hpPct) { s.hp = Math.max(1, Math.min(st.hpMax, Math.round(s.hp + st.hpMax * eff.hpPct))); }
    if (eff.hpFlat) { s.hp = Math.max(1, Math.min(st.hpMax, s.hp + eff.hpFlat)); }
    if (eff.qiPct) { s.qi = Math.max(0, Math.min(st.qiMax, Math.round(s.qi + st.qiMax * eff.qiPct))); }
    if (eff.apPct || eff.apFlat) {
      const maxAp = s.apMax || BMYL.Constants.getApMax(s.level);
      s.apMax = maxAp;
      const gain = Math.round((eff.apFlat || 0) + (eff.apPct ? maxAp * eff.apPct : 0));
      const before = s.ap || 0;
      s.ap = Math.max(0, Math.min(maxAp, before + gain));
      const actual = s.ap - before;
      if (actual !== 0) notes.push(`精力${actual > 0 ? "+" : ""}${actual}`);
    }
    if (eff.turbidity) { s.estate.turbidity = Math.max(0, s.estate.turbidity + eff.turbidity); notes.push(`浊气${eff.turbidity > 0 ? "+" : ""}${eff.turbidity}`); }
    if (eff.fieldFert) { s.estate.fieldFert = Math.max(0, Math.min(3, s.estate.fieldFert + eff.fieldFert)); notes.push(`田力+${eff.fieldFert}`); }
    if (eff.wallAdd) { s.furnace.wall = Math.max(0, Math.min(s.furnace.wallMax, s.furnace.wall + eff.wallAdd)); notes.push(`炉壁${eff.wallAdd > 0 ? "+" : ""}${eff.wallAdd}`); }
    if (eff.exposureAdd) { s.exposure = Math.max(0, Math.min(100, (s.exposure || 0) + eff.exposureAdd)); notes.push(`财露${eff.exposureAdd > 0 ? "+" : ""}${eff.exposureAdd}`); }
    if (eff.soulAdd && s.laojun) {
      s.laojun.soul = Math.max(0, Math.min(s.laojun.soulMax, s.laojun.soul + eff.soulAdd));
      if (s.laojun.soul > 0) s.laojun.sleeping = false;
      notes.push(`老君魂力${eff.soulAdd > 0 ? "+" : ""}${eff.soulAdd}`);
    }
    if (eff.body) {
      Object.entries(eff.body).forEach(([k, v]) => { s.body[k] = Math.max(10, s.body[k] + v); notes.push(`${k}+${v}`); });
    }
    if (eff.dao) {
      Object.entries(eff.dao).forEach(([k, v]) => { s.daoHeart[k] = +((s.daoHeart[k] || 1) + v).toFixed(1); });
    }
    if (eff.items) {
      Object.entries(eff.items).forEach(([id, qty]) => {
        s.items[id] = Math.max(0, (s.items[id] || 0) + qty);
        const info = BMYL.Catalog.items[id];
        if (info && qty !== 0) notes.push(`${info.name}${qty > 0 ? "+" : ""}${qty}`);
      });
    }
    if (eff.lifespanAdd) {
      const uses = s.lifespan.lifePillUses || 0;
      const mult = uses === 0 ? 1 : uses === 1 ? 0.5 : uses === 2 ? 0.25 : 0;
      if (mult > 0) {
        const capAdd = s.lifespan.base;
        const add = Math.round(Math.min(capAdd - s.lifespan.bonus, s.lifespan.base * eff.lifespanAdd * mult));
        s.lifespan.bonus = Math.max(0, s.lifespan.bonus + add);
        s.lifespan.max = s.lifespan.base + s.lifespan.bonus;
        s.lifespan.lifePillUses = uses + 1;
        notes.push(`延寿+${add}岁`);
      }
    }
    if (eff.expBuff) {
      s.buffs.expBonus = Math.max(s.buffs.expBonus, eff.expBuff);
      s.buffs.expBonusDays = 30;
      notes.push(`修速+${Math.round(eff.expBuff * 100)}%(30天)`);
    }
    checkAutoLevelUp(s);
    BMYL.Math.assertConservation(s);
    return notes;
  }

  function checkAutoLevelUp(s) {
    // 凡人 Lv0 → 炼气一层
    if (s.level === 0 && s.exp >= 60) {
      s.exp -= 60;
      s.level = 1;
      s.body = { 筋骨: 20, 经脉: 20, 丹田: 20, 神魂: 20 };
      if (s.constiMod) Object.entries(s.constiMod).forEach(([k, v]) => { s.body[k] += v * 5; });
      s.lifespan.base = 120;
      s.lifespan.max = 120 + s.lifespan.bonus;
      s.apMax = BMYL.Constants.getApMax(1);
      s.ap = s.apMax;
      const st = BMYL.Math.calcStats(s);
      s.hp = st.hpMax; s.qi = st.qiMax;
      BMYL.State.addLog(s, `感气开脉成功！正式踏入【炼气一层】，精力上限 100→${s.apMax}，寿元升至 120 岁！`, "epic");
      BMYL.State.recordChronicle(s, "入道", "完成凡人序章，踏入炼气一层。");
      BMYL.Audio.breakthrough();
    }

    while (s.level > 0 && s.level < BMYL.Constants.MAX_LEVEL) {
      if (BMYL.Constants.TRIAL_GATES[s.level]) break; // 等道试
      const need = BMYL.Math.getExpNext(s.level);
      if (need > 0 && s.exp >= need) {
        const oldLv = s.level;
        s.exp -= need;
        s.level += 1;
        BMYL.Math.growBodyOnLevelUp(s, oldLv, s.level);
        const st = BMYL.Math.calcStats(s);
        s.hp = st.hpMax; s.qi = st.qiMax;
        BMYL.State.addLog(s, `修为圆满，晋升【${BMYL.Math.getRealmLabel(s.level)}】 (Lv${s.level}/${BMYL.Constants.MAX_LEVEL})！`, "epic");
        if (BMYL.GrandLibrary) {
          const newly = BMYL.GrandLibrary.countUnlocked(s.level) - BMYL.GrandLibrary.countUnlocked(oldLv);
          if (newly > 0) BMYL.State.addLog(s, `万宝谱新激活 ${newly} 件物品（当前共 ${BMYL.GrandLibrary.countUnlocked(s.level)}/${BMYL.GrandLibrary.total}）！`, "good");
        }
      } else break;
    }
  }

  // 执行单次精力行动（大数值精力池 10~35，归零后绝不静默自动过天！）
  function performAction(s, actKey) {
    if (s.ended) return { ok: false, msg: "此生已至终局。" };
    const def = BMYL.Constants.ACTIONS.find(a => a.key === actKey);
    if (!def) return { ok: false, msg: "未知行动。" };
    if (!BMYL.State.isUnlocked(s, def.unlockKey)) {
      const rule = BMYL.Constants.UNLOCK_RULES.find(r => r.key === def.unlockKey);
      return { ok: false, msg: `未解锁：${rule ? rule.hint : "请推进主线"}` };
    }
    if (def.ap > 0 && s.ap < def.ap) {
      return { ok: false, msg: `精力不足（当前 ${BMYL.Constants.fmtNum(s.ap)}/${BMYL.Constants.fmtNum(s.apMax)}，需 ${def.ap}）！请点【休整调息】、【过10天】或服用【回气丹】恢复。` };
    }

    s.ap = Math.max(0, s.ap - def.ap);
    s.actionCount += 1;
    s.chapterActions += 1;
    const st = BMYL.Math.calcStats(s);
    const season = BMYL.Constants.SEASONS[s.time.seasonIdx];
    let msg = "";
    let followup = null;

    // v5.0：行动收益全面挂钩本境 cultBase(R)，彻底杜绝神帝采药+16！
    const cb = BMYL.Constants.getCultBase(s.level);
    if (actKey === "herb") {
      const petB = BMYL.Math.getPetBonuses(s);
      const qty = Math.max(1, Math.round(2 * season.farmMul) + (petB.spdPct > 0 ? 1 : 0));
      const herbExp = Math.round(cb * 0.35);
      s.items["CAO-001"] = (s.items["CAO-001"] || 0) + qty;
      s.items["CAO-002"] = (s.items["CAO-002"] || 0) + 1;
      s.items["CAO-075"] = (s.items["CAO-075"] || 0) + 1;
      s.exp += herbExp;
      msg = `采药寻材（-${def.ap}精力）：青芜草+${qty}、回春花+1、灵泉水+1、修为+${BMYL.Constants.fmtNum(herbExp)}${petB.spdPct > 0 ? "（灰羽鹤+1）" : ""}`;
    } else if (actKey === "rest") {
      const recAp = Math.round(s.apMax * 0.5);
      const beforeAp = s.ap;
      s.ap = Math.min(s.apMax, s.ap + recAp);
      const gainAp = s.ap - beforeAp;
      s.hp = st.hpMax;
      s.qi = st.qiMax;
      s.load = Math.max(0, s.load - Math.round(st.safeLoad * 0.5));
      s.status.pillToxin = Math.max(0, +(s.status.pillToxin - 1).toFixed(1));
      s.status.heartDemon = Math.max(0, s.status.heartDemon - 8);
      // 休整耗时 3 天（真实流逝时间与寿元，不触发静默 10 天跳转！）
      s.time.totalDays += 3;
      s.time.seasonIdx = Math.floor((s.time.totalDays % 120) / 30) % 4;
      s.ageExact = +((typeof s.ageExact === "number" ? s.ageExact : s.age) + 3 / 120).toFixed(4);
      s.age = Math.floor(s.ageExact);
      if (s.ageExact >= s.lifespan.max) {
        s.ended = true; s.endingKey = "zuohua";
        s.age = Math.floor(s.lifespan.max);
        BMYL.State.recordChronicle(s, "坐化", `${s.name}调息间大限已至，寿至 ${s.age} 岁力竭坐化。`);
        followup = { kind: "death" };
      }
      msg = `休整调息（耗时3天）：精力+${BMYL.Constants.fmtNum(gainAp)}（${BMYL.Constants.fmtNum(s.ap)}/${BMYL.Constants.fmtNum(s.apMax)}），气血灵力回满，丹毒-1，负荷大幅回落。`;
    } else if (actKey === "cultivate") {
      const spd = BMYL.Math.calcCultSpeed(s);
      const mKey = (s.meridian && s.meridian.mode) || "balance";
      const mDef = (BMYL.Constants.MERIDIAN_MODES || []).find(x => x.key === mKey) || { label: "均衡", cultMul: 1.0, stoneCost: 0, loadAdd: 0 };
      let useMul = mDef.cultMul || 1.0;
      let costNote = "";
      if (mDef.stoneCost > 0) {
        if (s.stones >= mDef.stoneCost) {
          s.stones -= mDef.stoneCost;
          costNote = `，耗${BMYL.Constants.getCurrencyName(s.level)}${mDef.stoneCost}`;
        } else {
          useMul = 1.0;
          costNote = `（灵石不足，自动回落均衡）`;
        }
      }
      const gain = Math.round(spd.value * useMul);
      s.exp += gain;
      s.load = mDef.loadAdd > 0
        ? Math.min(st.safeLoad * 1.5, s.load + mDef.loadAdd)
        : Math.max(0, s.load - Math.round(st.safeLoad * 0.12));
      msg = `吐纳修炼【${mDef.label}】：修为+${BMYL.Constants.fmtNum(gain)}${costNote}${spd.capped ? "（触容量上限）" : ""}`;
    } else if (actKey === "spirit") {
      const std = BMYL.Math.getStdBody(s.level);
      const cap = Math.round(std * 1.35);
      const spGain = Math.max(4, Math.round(std * 0.10 * (1 + (s.insightBonus || 0) * 0.02)));
      const beforeSp = s.body.神魂 || 20;
      s.body.神魂 = Math.min(cap, beforeSp + spGain);
      const actualSp = s.body.神魂 - beforeSp;
      const expGain = Math.round(cb * 0.18);
      s.exp += expGain;
      s.status.heartDemon = Math.max(0, s.status.heartDemon - 5);
      if (actualSp <= 0) {
        msg = `凝神观想：神念已达本境圆满（${BMYL.Constants.fmtNum(cap)}），心魔-5，修为+${BMYL.Constants.fmtNum(expGain)}，破境后可继续拔升！`;
      } else {
        msg = `凝神观想（-${def.ap}精力）：神念+${BMYL.Constants.fmtNum(actualSp)}（${BMYL.Constants.fmtNum(s.body.神魂)}/${BMYL.Constants.fmtNum(cap)}），心魔-5，修为+${BMYL.Constants.fmtNum(expGain)}！`;
      }
    } else if (actKey === "body") {
      if (st.loadPct > 80) {
        s.load = Math.max(0, s.load - Math.round(st.safeLoad * 0.35));
        msg = "负荷过高未敢硬练，改行卸力调息（负荷-35%）";
      } else {
        const psBody = s.playstyle === "body" ? 1 : 0;
        const std = BMYL.Math.getStdBody(s.level);
        const gain = Math.max(2, Math.round(std * 0.08 * season.bodyMul) + psBody);
        const cap = Math.round(std * 1.35);
        s.body.筋骨 = Math.min(cap, s.body.筋骨 + gain);
        s.body.丹田 = Math.min(cap, s.body.丹田 + Math.max(1, Math.round(gain * 0.7)));
        s.load = Math.max(0, s.load - Math.round(st.safeLoad * 0.35));
        msg = `淬体炼体：筋骨+${BMYL.Constants.fmtNum(gain)}${psBody ? "（体修+1）" : ""}，人身炉壁更加厚实！`;
      }
    } else if (actKey === "talk") {
      const talkExp = Math.round(cb * 0.25);
      s.status.heartDemon = Math.max(0, s.status.heartDemon - 12);
      s.status.mood = Math.min(100, s.status.mood + 15);
      s.insightBonus = Math.min(20, (s.insightBonus || 0) + 1);
      s.exp += talkExp;
      msg = `围炉夜话：心魔-12，心情+15，悟性+1，修为+${BMYL.Constants.fmtNum(talkExp)}。`;
    } else if (actKey === "warm") {
      const wr = warmFurnace(s);
      msg = wr.msg;
    } else if (actKey === "explore") {
      const loc = BMYL.Constants.LOCATIONS.find(l => l.id === s.location) || BMYL.Constants.LOCATIONS[0];
      const r = Math.random();
      if (r < 0.28) {
        const enc = pickEncounter(s);
        if (enc) {
          applyEffect(s, enc.eff);
          BMYL.State.recordChronicle(s, "奇遇", `于${loc.name}遇奇遇【${enc.name}】`);
          followup = { kind: "encounter", data: enc };
          msg = `触发奇遇【${enc.name}】！`;
        }
      }
      if (!followup && r < 0.68) {
        followup = { kind: "combat", mobs: BMYL.Enemies.makeExploreEncounter(loc, s.level) };
        msg = `于${loc.name}遭遇敌袭！`;
      }
      if (!followup) {
        const petB = BMYL.Math.getPetBonuses(s);
        const rogueMul = s.playstyle === "rogue" ? 1.2 : 1.0;
        const stones = Math.round((6 + BMYL.Constants.getRealmIndex(s.level) * 14 + loc.danger * 4 + Math.random() * 6) * season.exploreMul * rogueMul * (1 + petB.dropPct));
        const ess = Math.round(5 + loc.danger * 3 + s.level * 0.5);
        const exExp = Math.round(cb * 0.55);
        s.stones += stones; s.ess += ess; s.exp += exExp;
        if (s.playstyle === "rogue") s.exposure = Math.max(0, (s.exposure || 0) - 2);
        msg = `游历采集：${BMYL.Constants.getCurrencyName(s.level)}+${BMYL.Constants.fmtNum(stones)}、道源+${BMYL.Constants.fmtNum(ess)}、修为+${BMYL.Constants.fmtNum(exExp)}`;
      }
    }

    BMYL.State.addLog(s, msg, "good");
    checkAutoLevelUp(s);

    // 正典第 1 章节奏节点：行动满 2 次触发《雨夜青云宗》，解锁修炼！
    if (s.mode === "canon" && s.chapter === 1 && s.chapterActions === 2 && !s.seenScenes.includes("ch1_open")) {
      BMYL.State.unlock(s, "cultivate");
      followup = followup || { kind: "scene", sceneKey: "ch1_open" };
    }
    // P1：章节中自然触发该章挂接的扩展剧本（令 86 段剧本真正可玩可见！）
    if (s.mode === "canon" && !followup && s.chapterActions >= 1) {
      const chObj = BMYL.Story.CHAPTERS.find(c => c.ch === s.chapter);
      if (chObj && chObj.extraScenes && chObj.extraScenes.length) {
        const nextEx = chObj.extraScenes.find(k => BMYL.Dialogue.SCENES[k] && !s.seenScenes.includes(k));
        if (nextEx) followup = { kind: "scene", sceneKey: nextEx };
      }
    }

    // 不再静默自动推进 10 天！精力见底时由玩家自主选择：休整调息 / 过10天 / 服回气丹
    BMYL.Audio.click();
    BMYL.State.save(s);
    return { ok: true, msg, followup };
  }

  // 推进 N 天（10 / 30 / 120 / 360），结算药圃生长、节气、洞府账本、年龄与事件
  function advanceDays(s, days = 10, rollEvent = true) {
    const steps = Math.max(1, Math.round(days / 10));
    let followup = null;
    const oldYear = Math.floor(s.time.totalDays / 120);

    for (let i = 0; i < steps; i++) {
      const prevYear = Math.floor(s.time.totalDays / 120);
      s.time.totalDays += 10;
      const newYear = Math.floor(s.time.totalDays / 120);
      const dayInYear = s.time.totalDays % 120;
      s.time.seasonIdx = Math.floor(dayInYear / 30) % 4;

      // 多槽药圃生长 + 成熟后留地继续攒【年份】（10年/百年/千年药材！青木蚕额外加成！）
      const petYr = BMYL.Math.getPetBonuses(s).yearPct;
      s.garden.forEach(plot => {
        if (!plot.cropId || plot.dead) return;
        if (plot.daysLeft > 0) {
          plot.daysLeft = Math.max(0, plot.daysLeft - 10);
        } else {
          plot.years = +((plot.years || 0) + 1 * (1 + petYr)).toFixed(1);
        }
      });

      // 每 30 天（一季/月）结算具名弟子产出、月俸、忠诚与秘境谷归来！
      if (s.time.totalDays % 30 === 0 && s.disciples && s.disciples.length > 0) {
        let totalStipend = 0;
        const alive = [];
        s.disciples.forEach(d => {
          totalStipend += d.stipend || 2;
          if (d.dispatch && d.dispatch.daysLeft > 0) {
            d.dispatch.daysLeft = Math.max(0, d.dispatch.daysLeft - 30);
            if (d.dispatch.daysLeft <= 0) {
              const v = BMYL.Constants.SECRET_VALLEYS.find(x => x.id === d.dispatch.valleyId);
              if (v) {
                if (Math.random() < 0.85) {
                  s.items[v.coreDrop] = (s.items[v.coreDrop] || 0) + 1;
                  s.items[v.herbDrop] = (s.items[v.herbDrop] || 0) + 2;
                  if (s.sect) s.sect.incense = (s.sect.incense || 0) + 35;
                  d.lv = Math.min(BMYL.Constants.MAX_LEVEL, (d.lv || 1) + 1);
                  d.loyalty = Math.min(100, (d.loyalty || 70) + 6);
                  BMYL.State.addLog(s, `弟子【${d.name}】自 ${v.name} 平安归来！献上内丹×1、灵草×2、香火+35！`, "epic");
                } else {
                  d.loyalty = Math.max(20, (d.loyalty || 70) - 8);
                  BMYL.State.addLog(s, `弟子【${d.name}】于 ${v.name} 负伤空手而回，需休养。`, "warn");
                }
              }
              d.dispatch = null;
            }
          } else if (d.role === "herb") {
            s.items["CAO-001"] = (s.items["CAO-001"] || 0) + 1;
            if (s.sect) s.sect.incense = (s.sect.incense || 0) + 8;
          } else if (d.role === "dan") {
            s.items["HUI-01"] = (s.items["HUI-01"] || 0) + 1;
            if (s.sect) s.sect.incense = (s.sect.incense || 0) + 10;
          } else if (d.role === "guard") {
            if (s.sect) s.sect.incense = (s.sect.incense || 0) + 12;
          } else {
            if (s.sect) s.sect.incense = (s.sect.incense || 0) + 6;
          }
          alive.push(d);
        });
        if (s.stones >= totalStipend) {
          s.stones -= totalStipend;
        } else {
          s.stones = 0;
          const kept = [];
          alive.forEach(d => {
            d.loyalty = Math.max(0, (d.loyalty || 70) - 20);
            if (d.loyalty <= 0) {
              BMYL.State.addLog(s, `拖欠月俸！弟子【${d.name}】失望叛离山门！`, "warn");
            } else kept.push(d);
          });
          s.disciples = kept;
        }
      }

      // 定时妖潮 / 劫修攻山警报（开宗后每 360 天一次！）
      if (s.sect && s.sect.unlocked && s.time.totalDays >= (s.nextWaveDay || 360)) {
        s.nextWaveDay = s.time.totalDays + 360;
        const loc = BMYL.Constants.LOCATIONS.find(l => l.id === s.location) || BMYL.Constants.LOCATIONS[0];
        s.ap = s.apMax;
        if (s.sect) s.sect.incense = (s.sect.incense || 0) + 60;
        BMYL.State.addLog(s, "护山大阵鸣警！妖潮劫修袭扰山门，迎战护宗！", "warn");
        BMYL.State.save(s);
        return { ok: true, followup: { kind: "combat", mobs: BMYL.Enemies.makeExploreEncounter(loc, Math.max(2, s.level)), meta: { isBeastWave: true } } };
      }

      // 炉影淬丹（v2.3 纯粹淬丹：仅限丹药/废丹，1→1 去毒升极品无倍化 + 产药渣灰×1）
      if (s.furnace.recast && s.furnace.recast.itemId) {
        s.furnace.recast.daysLeft = Math.max(0, s.furnace.recast.daysLeft - 10);
        if (s.furnace.recast.daysLeft <= 0) {
          const rid = s.furnace.recast.itemId;
          const rInfo = BMYL.Catalog.items[rid];
          s.items[rid] = (s.items[rid] || 0) + 1;
          s.items["HUI-01"] = (s.items["HUI-01"] || 0) + 1;
          s.recastMarks[rid] = true; // 盖印防二次套娃！
          s.furnace.recast = { itemId: null, daysLeft: 0, totalDays: 0, qtyOut: 0 };
          BMYL.State.addLog(s, `炉影淬丹完成！去尽丹毒得无瑕极品【${rInfo ? rInfo.name : rid}】×1（无倍化，已烙炉影印禁二次强化）+ 药渣灰×1`, "epic");
        }
      }

      // 随身炉中界避祸降财露，微耗炉壁
      if (s.furnace.insideWorld) {
        s.exposure = Math.max(0, (s.exposure || 0) - 8);
        s.furnace.wall = Math.max(10, s.furnace.wall - 2);
      } else if ((s.exposure || 0) > 0) {
        s.exposure = Math.max(0, s.exposure - 2);
      }

      // 宗门香火愿力积累
      if (s.sect && s.sect.unlocked) {
        const gainInc = Math.max(2, Math.round((s.sect.members || 6) * 0.65 * (0.8 + (s.sect.spiritLv || 1) * 0.25)));
        s.sect.incense = (s.sect.incense || 0) + gainInc;
      }

      // 卷一核心：百日交丹之约倒计时（到期立刻打断快进弹出双抉择！）
      if (s.pact && s.pact.active && !s.pact.resolved) {
        s.pact.daysLeft = Math.max(0, s.pact.daysLeft - 10);
        if (s.pact.daysLeft <= 0) {
          s.ap = s.apMax;
          BMYL.State.save(s);
          return { ok: true, followup: { kind: "pact" } };
        }
      }

      // 财露过高触发暗巷截杀（不在炉中界时）
      if (!s.furnace.insideWorld && (s.exposure || 0) >= 60 && Math.random() < 0.30) {
        const loc = BMYL.Constants.LOCATIONS.find(l => l.id === s.location) || BMYL.Constants.LOCATIONS[0];
        s.exposure = Math.max(20, s.exposure - 20);
        s.ap = s.apMax;
        BMYL.State.addLog(s, "财露招祸！暗夜劫修盯上你了！", "warn");
        BMYL.State.save(s);
        return { ok: true, followup: { kind: "combat", mobs: BMYL.Enemies.makeExploreEncounter(loc, Math.max(2, s.level)), meta: { isAmbush: true } } };
      }

      // Buff 倒计时
      if (s.buffs.expBonusDays > 0) {
        s.buffs.expBonusDays = Math.max(0, s.buffs.expBonusDays - 10);
        if (s.buffs.expBonusDays === 0) s.buffs.expBonus = 0;
      }

      // 洞府账本自动结算
      if (s.estate.unlocked) {
        const arrLv = s.estate.facilities.array || 1;
        const net = Math.round(16.7 * (0.7 + arrLv * 0.35) + (s.sect.unlocked ? 60 : 0));
        s.stones += Math.max(2, Math.round(net * 0.45));
        s.estate.turbidity = +(s.estate.turbidity + 1.2).toFixed(1);
        s.estate.lastNet = net;
        if (s.estate.turbidity >= 20) s.estate.veinHealth = Math.max(20, s.estate.veinHealth - 6);
      }

      // 跨年增龄（同步更新 ageExact，且所有模式真寿尽坐化！）
      if (newYear > prevYear) {
        s.ageExact = +(Math.max(s.ageExact || s.age, s.age + 1)).toFixed(2);
        s.age = Math.floor(s.ageExact);
        const tr = Math.random();
        s.world.tide = tr < 0.22 ? "小年" : tr > 0.78 ? "大年" : "平年";
        BMYL.State.addLog(s, `入道第 ${newYear} 年！你已 ${s.age}/${s.lifespan.max} 岁，灵潮【${s.world.tide}】。`, "epic");
        if (s.age >= s.lifespan.max) {
          s.ended = true; s.endingKey = "zuohua";
          BMYL.State.recordChronicle(s, "坐化", `${s.name}寿至 ${s.age} 岁，大限耗尽，于炉火旁力竭坐化。`);
          return { ok: true, followup: { kind: "death" } };
        }
      }

      // 周期事件（遇抉择立刻停下快进！）
      if (rollEvent && (i === steps - 1 || steps > 1)) {
        const evt = rollPeriodEvent(s);
        if (evt) {
          followup = { kind: "event", data: evt };
          break;
        }
      }
    }

    s.ap = s.apMax; // 回满精力
    const st = BMYL.Math.calcStats(s);
    s.hp = Math.min(st.hpMax, s.hp + Math.round(st.hpMax * 0.15));
    s.qi = Math.min(st.qiMax, s.qi + Math.round(st.qiMax * 0.2));
    BMYL.Math.assertConservation(s);
    BMYL.Audio.endXun();
    BMYL.State.save(s);
    return { ok: true, followup };
  }

  function rollPeriodEvent(s) {
    const roll = Math.floor(Math.random() * 100) + 1;
    let tier = null;
    if (s.world.noEventStreak >= 2) tier = "small";
    else if (roll <= 40) { s.world.noEventStreak += 1; return null; }
    else if (roll <= 68) tier = "small";
    else if (roll <= 84) tier = "opportunity";
    else if (roll <= 94) tier = "friction";
    else tier = "risk";
    s.world.noEventStreak = 0;
    const loc = BMYL.Constants.LOCATIONS.find(l => l.id === s.location) || BMYL.Constants.LOCATIONS[0];
    const pOrder = BMYL.Constants.getWorldOrder(BMYL.Constants.getWorldForLevel(s.level));
    const pool = BMYL.Events.XUN_POOL.filter(e => {
      if ((s.eventsCooldown[e.id] || 0) > s.time.totalDays) return false;
      const eTier = e.tier;
      if (eTier !== tier) return false;
      const eRealm = e.realm || "any";
      if (eRealm !== "any" && eRealm !== loc.realm) {
        if (BMYL.Constants.getWorldOrder(eRealm) > pOrder) return false;
        if (eRealm !== BMYL.Constants.getWorldForLevel(s.level)) return false;
      }
      if (e.minLv && s.level < e.minLv) return false;
      if (e.minCh && s.mode === "canon" && s.chapter < e.minCh) return false;
      if (e.reqComp && !(s.companions || []).includes(e.reqComp)) return false;
      if (e.reqLaojun && !(s.laojun && s.laojun.awake)) return false;
      return true;
    });
    if (!pool.length) return null;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    s.eventsCooldown[picked.id] = s.time.totalDays + 80;
    return picked;
  }

  function pickEncounter(s) {
    const basePool = BMYL.Events.ENCOUNTERS.filter(e => e.minLv <= s.level && !s.encountersDone.includes(e.id));
    const adv12 = ((BMYL.Compendium && BMYL.Compendium.adventures12) || [])
      .filter(a => (a.minLv || 1) <= s.level && s.level <= (a.maxLv || BMYL.Constants.MAX_LEVEL) && !s.encountersDone.includes(a.id))
      .map(a => ({
        id: a.id, name: a.name, text: a.text, cost: "顺手收取",
        eff: { stones: (a.effect && a.effect.stones) || 12, exp: 35, ess: 6 }
      }));
    const pool = [...basePool, ...adv12];
    if (!pool.length) return null;
    const enc = pool[Math.floor(Math.random() * pool.length)];
    s.encountersDone.push(enc.id);
    return enc;
  }

  // 12 垄多槽药圃：扩建 / 播种 / 五性炉灰催熟（早熟+年份加速）/ 年份收获
  function unlockGardenPlot(s) {
    if ((s.gardenUnlocked || 2) >= 12) return { ok: false, msg: "药圃已扩建至满阶 12 垄！" };
    const cost = 20 * (s.gardenUnlocked || 2);
    if (s.stones < cost) return { ok: false, msg: `${BMYL.Constants.getCurrencyName(s.level)}不足（扩建需 ${cost}）。` };
    s.stones -= cost;
    s.gardenUnlocked = (s.gardenUnlocked || 2) + 1;
    BMYL.Audio.seal();
    const msg = `药圃扩建成功！当前可用 ${s.gardenUnlocked}/12 垄！`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  function plantCrop(s, plotIdx, cropId) {
    if (plotIdx >= (s.gardenUnlocked || 2)) return { ok: false, msg: "此垄尚未扩建开垦。" };
    const plot = s.garden[plotIdx];
    const preset = BMYL.Constants.GARDEN_CROPS.find(c => c.id === cropId);
    const herbItem = BMYL.Catalog.items[cropId];
    const crop = preset || (herbItem && herbItem.cat === "herb" ? { id: cropId, name: herbItem.name, growDays: 30 + (herbItem.tier || 1) * 15, baseYield: 2 } : null);
    if (!plot || !crop) return { ok: false, msg: "作物无效。" };
    if ((s.items[cropId] || 0) < 1) return { ok: false, msg: `需留 1 份【${crop.name}】作种！` };
    s.items[cropId] -= 1;
    plot.cropId = cropId;
    plot.daysLeft = crop.growDays;
    plot.totalDays = crop.growDays;
    plot.ashCount = 0;
    plot.years = 0;
    plot.dead = false;
    const mNote = addMastery(s, "garden", 6);
    BMYL.Audio.click();
    return { ok: true, msg: `药圃 ${plotIdx + 1} 垄播下【${crop.name}】，需 ${crop.growDays} 天成熟（${mNote}）。` };
  }

  function fertilizePlot(s, plotIdx, ashId = "HUI-01") {
    const plot = s.garden[plotIdx];
    if (!plot || !plot.cropId || plot.dead) return { ok: false, msg: "此垄无可施肥作物。" };
    const ash = BMYL.Catalog.items[ashId];
    if (!ash || (s.items[ashId] || 0) < 1) return { ok: false, msg: `缺【${ash ? ash.name : ashId}】！` };
    s.items[ashId] -= 1;
    plot.ashCount += 1;
    if (plot.ashCount >= 3 && ashId !== "HUI-04" && ashId !== "HUI-05") {
      plot.dead = true;
      BMYL.Audio.fail();
      return { ok: false, msg: "连撒 3 次燥灰过猛烧根！作物枯死（兽骨灰/净蚀灰可护根）。" };
    }
    if (ashId === "HUI-02") { plot.years = +( (plot.years || 0) + 15 ).toFixed(1); }
    else if (ashId === "HUI-05") { plot.ashCount = Math.max(0, plot.ashCount - 1); }
    plot.daysLeft = Math.max(0, plot.daysLeft - (ashId === "HUI-03" ? 10 : 20));
    const mNote = addMastery(s, "garden", 8);
    BMYL.Audio.alchemy();
    const extra = ashId === "HUI-02" ? "，年份暴涨+15年" : ashId === "HUI-05" ? "，净蚀护根不燥" : "";
    return { ok: true, msg: `撒入【${ash.name}】！早熟催生${extra}（当前 ${plot.ashCount}/2 次 · ${mNote}）。` };
  }

  function harvestPlot(s, plotIdx) {
    const plot = s.garden[plotIdx];
    if (!plot || !plot.cropId || plot.dead || plot.daysLeft > 0) return { ok: false, msg: "尚未成熟。" };
    const preset = BMYL.Constants.GARDEN_CROPS.find(c => c.id === plot.cropId);
    const herbItem = BMYL.Catalog.items[plot.cropId];
    const crop = preset || { id: plot.cropId, name: herbItem ? herbItem.name : plot.cropId, baseYield: 2 };
    const yrs = Math.floor(plot.years || 0);
    const yearMul = yrs >= 1000 ? 4 : yrs >= 100 ? 3 : yrs >= 10 ? 2 : 1;
    const gRank = BMYL.Constants.getMasteryRank((s.mastery && s.mastery.garden) || 0);
    const qty = Math.max(1, Math.round((crop.baseYield + plot.ashCount) * yearMul * (1 + gRank.bonusPct / 100)));
    s.items[crop.id] = (s.items[crop.id] || 0) + qty;
    if (yrs >= 10) s.ess += yearMul * 8;
    plot.cropId = null; plot.ashCount = 0; plot.daysLeft = 0; plot.totalDays = 0; plot.years = 0;
    s.exp += 20 * yearMul;
    const mNote = addMastery(s, "garden", 15 + Math.min(60, Math.round(yrs * 0.5)));
    BMYL.Audio.heal();
    return { ok: true, msg: `喜获${yrs >= 10 ? `${yrs}年` : ""}【${crop.name}】×${qty}！修为+${20 * yearMul}，${mNote}。` };
  }

  // 实时生命线心跳（一进游戏就会真实流逝寿元，啥也不干到 120 岁力竭坐化！）
  function tickLife(s, days = 1) {
    if (!s || s.ended || days <= 0) return { died: false };
    s.time.totalDays += days;
    s.time.seasonIdx = Math.floor((s.time.totalDays % 120) / 30) % 4;
    s.ageExact = +((s.ageExact || s.age || 18) + days / 120).toFixed(4);
    const newAge = Math.floor(s.ageExact);
    if (newAge > s.age) {
      s.age = newAge;
      if (s.sect && s.sect.unlocked) {
        s.sect.incense = (s.sect.incense || 0) + Math.max(4, Math.round((s.sect.members || 6) * 0.4));
      }
      BMYL.State.addLog(s, `岁月流逝，你已 ${s.age}/${s.lifespan.max} 岁。`, s.age >= s.lifespan.max * 0.85 ? "warn" : "");
    }
    if (s.ageExact >= s.lifespan.max) {
      s.ended = true; s.endingKey = "zuohua";
      s.age = Math.floor(s.lifespan.max);
      BMYL.State.recordChronicle(s, "坐化", `${s.name}未能在大限前破境，寿至 ${s.age} 岁力竭坐化。`);
      BMYL.State.save(s, true);
      return { died: true };
    }
    return { died: false };
  }

  // 购买并参悟玉简（永久解锁丹方 / 符方 / 阵图！）
  function buyAndLearnScroll(s, scrollId) {
    const sc = (BMYL.Catalog.SCROLLS || {})[scrollId];
    if (!sc) return { ok: false, msg: "无此玉简。" };
    if ((s.unlockedRecipes || []).includes(sc.targetId)) return { ok: false, msg: "已参悟此玉简！" };
    if (s.stones < sc.price) return { ok: false, msg: `${BMYL.Constants.getCurrencyName(s.level)}不足（需 ${sc.price}）。` };
    s.stones -= sc.price;
    s.unlockedRecipes.push(sc.targetId);
    const scTier = sc.tier || (BMYL.Catalog.items[sc.targetId] && BMYL.Catalog.items[sc.targetId].tier) || 1;
    const std = BMYL.Math.getStdBody(s.level);
    const spGain = Math.max(2 * scTier, Math.round(std * (0.015 + scTier * 0.015)));
    s.body.神魂 += spGain;
    BMYL.Audio.seal();
    const msg = `参悟${scTier}品【${sc.name}】！永久掌握制作之法，神魂+${BMYL.Constants.fmtNum(spGain)}！`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  // 制符（激活全部 60 种灵符！首次绘制每张新符方奖励神魂+1，杜绝无限刷神魂漏洞！）
  function craftTalisman(s, fuId) {
    const fu = BMYL.Catalog.items[fuId];
    if (!fu || fu.cat !== "talisman" || !fu.recipe) return { ok: false, msg: "无此符方。" };
    if (!(s.unlockedRecipes || []).includes(fuId)) return { ok: false, msg: "尚未参悟对应符方玉简！请前往坊市玉简坊购得。" };
    for (const [matId, qty] of Object.entries(fu.recipe)) {
      if ((s.items[matId] || 0) < qty) return { ok: false, msg: `缺材：${(BMYL.Catalog.items[matId] || {}).name || matId}×${qty}` };
    }
    for (const [matId, qty] of Object.entries(fu.recipe)) s.items[matId] -= qty;
    s.items[fuId] = (s.items[fuId] || 0) + 1;
    const tRank = BMYL.Constants.getMasteryRank((s.mastery && s.mastery.talisman) || 0);
    const extraFu = tRank.bonusPct > 0 && Math.random() < (tRank.bonusPct / 100) ? 1 : 0;
    if (extraFu) s.items[fuId] += extraFu;
    const tier = fu.tier || 1;
    const cb = BMYL.Constants.getCultBase(s.level);
    const std = BMYL.Math.getStdBody(s.level);
    const expGain = Math.max(12 + tier * 10, Math.round(cb * (0.12 + tier * 0.05)));
    s.exp += expGain;
    s.craftedRecipes = s.craftedRecipes || {};
    let spNote = "";
    if (!s.craftedRecipes[fuId]) {
      s.craftedRecipes[fuId] = true;
      const spGain = Math.max(2 * tier, Math.round(std * (0.012 + tier * 0.012)));
      s.body.神魂 += spGain;
      spNote = `首绘${tier}品悟纹神魂+${BMYL.Constants.fmtNum(spGain)}，`;
    }
    const mNote = addMastery(s, "talisman", 10 + tier * 8);
    checkAutoLevelUp(s);
    BMYL.Audio.alchemy();
    const msg = `绘成【${fu.name}】×${1 + extraFu}${extraFu ? "（熟练触发双符！）" : ""}！${spNote}修为+${BMYL.Constants.fmtNum(expGain)}，${mNote}。`;
    BMYL.State.addLog(s, msg, "good");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  // 布阵（激活全部 34 座阵法！永久提升修炼速度与炉壁上限！）
  function deployFormation(s, zhId) {
    const zh = (BMYL.Catalog.FORMATIONS || []).find(x => x.id === zhId);
    if (!zh) return { ok: false, msg: "无此阵法。" };
    if (!(s.unlockedRecipes || []).includes(zhId)) return { ok: false, msg: "尚未参悟对应阵图玉简！" };
    if ((s.activeFormations || []).includes(zhId)) return { ok: false, msg: "此阵已布置运行中！" };
    if (s.stones < zh.costStones) return { ok: false, msg: `${BMYL.Constants.getCurrencyName(s.level)}不足（需 ${zh.costStones}）。` };
    if ((s.items[zh.costMat] || 0) < zh.costMatQty) {
      return { ok: false, msg: `缺材：${(BMYL.Catalog.items[zh.costMat] || {}).name || zh.costMat}×${zh.costMatQty}` };
    }
    s.stones -= zh.costStones;
    s.items[zh.costMat] -= zh.costMatQty;
    s.activeFormations.push(zhId);
    const fmRank = BMYL.Constants.getMasteryRank((s.mastery && s.mastery.formation) || 0);
    const wallGain = Math.max(zh.wallBonus || 10, Math.round((zh.wallBonus || 10) * (1 + fmRank.bonusPct / 100)));
    s.furnace.wallMax += wallGain;
    s.furnace.wall = Math.min(s.furnace.wallMax, s.furnace.wall + wallGain);
    const mNote = addMastery(s, "formation", 25 + Math.round((zh.wallBonus || 10) * 1.2));
    BMYL.Audio.breakthrough();
    const msg = `布成【${zh.name}】！修炼速度永久+${Math.round((zh.cultBonus || 0.05) * 100)}%，炉壁上限+${wallGain}，${mNote}！`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  // 坊市买卖（双向经济：严格限制 <= 当前境界阶位，杜绝跨界买高品！）
  function buyItem(s, itemId, qty = 1) {
    const info = BMYL.Catalog.items[itemId];
    if (!info || qty < 1) return { ok: false, msg: "无效商品。" };
    const maxTier = BMYL.Constants.getMaxTierForLevel(s.level);
    if ((info.tier || 1) > maxTier) return { ok: false, msg: `境界不足！坊市当前仅开放至 ${maxTier} 阶物资（需晋升更高境界）。` };
    const curName = BMYL.Constants.getCurrencyName(s.level);
    const price = Math.max(1, info.price || Math.round((info.eq || 2) * 1.8));
    const disc = (s.alchemistRank || 0) >= 1 && info.cat === "herb" ? 0.95 : 1.0;
    const totalCost = Math.max(1, Math.round(price * qty * disc));
    if (s.stones < totalCost) return { ok: false, msg: `${curName}不足（需 ${totalCost}，当前 ${s.stones}）。` };
    s.stones -= totalCost;
    s.items[itemId] = (s.items[itemId] || 0) + qty;
    BMYL.Audio.click();
    const msg = `购入【${info.name}】×${qty}（-${totalCost}${curName}）`;
    BMYL.State.addLog(s, msg, "good");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  function sellItem(s, itemId, qty = 1) {
    const info = BMYL.Catalog.items[itemId];
    if (!info || (s.items[itemId] || 0) < qty || qty < 1) return { ok: false, msg: "库存不足。" };
    const curName = BMYL.Constants.getCurrencyName(s.level);
    const unit = Math.max(1, Math.round((info.price || (info.eq || 2) * 1.5) * 0.65));
    const gain = unit * qty;
    s.items[itemId] -= qty;
    s.stones += gain;
    if ((info.tier || 1) >= 3 || gain >= 30) s.exposure = Math.min(100, (s.exposure || 0) + 4);
    BMYL.Audio.click();
    const msg = `出售【${info.name}】×${qty}（+${gain}${curName}）`;
    BMYL.State.addLog(s, msg, "good");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  // 炉铸炼器（接通 forge 流派 9 折 + 铸成自动穿戴生效！）
  function forgeItem(s, recipeId) {
    const r = BMYL.Constants.FORGE_RECIPES.find(x => x.id === recipeId);
    if (!r) return { ok: false, msg: "无此器方。" };
    if (!BMYL.State.isUnlocked(s, "forge")) return { ok: false, msg: "尚未开启器坊（第3章解锁）！" };
    if (s.forgedItems.includes(r.id)) return { ok: false, msg: "已炉铸过此法宝。" };
    const curName = BMYL.Constants.getCurrencyName(s.level);
    const disc = s.playstyle === "forge" ? 0.9 : 1.0;
    const essCost = Math.max(1, Math.round(r.ess * disc));
    const stCost = Math.max(1, Math.round(r.stones * disc));
    if (s.ess < essCost) return { ok: false, msg: `道源不足（需 ${essCost}）` };
    if (s.stones < stCost) return { ok: false, msg: `${curName}不足（需 ${stCost}）` };
    if ((s.items[r.mat] || 0) < r.matQty) return { ok: false, msg: `缺材 ${(BMYL.Catalog.items[r.mat] || {}).name || r.mat}×${r.matQty}` };
    s.ess -= essCost;
    s.stones -= stCost;
    s.items[r.mat] -= r.matQty;
    s.forgedItems.push(r.id);
    s.ownedTreasures = s.ownedTreasures || [];
    if (!s.ownedTreasures.includes(r.id)) s.ownedTreasures.push(r.id);
    s.equippedTreasures = s.equippedTreasures || [];
    if (s.equippedTreasures.length < 4 && !s.equippedTreasures.includes(r.id)) s.equippedTreasures.push(r.id);
    const fRank = BMYL.Constants.getMasteryRank((s.mastery && s.mastery.forge) || 0);
    const mul = 1 + fRank.bonusPct / 100;
    Object.entries(r.bonus).forEach(([k, v]) => { s.body[k] += Math.max(v, Math.round(v * mul)); });
    s.items["HUI-01"] = (s.items["HUI-01"] || 0) + 1;
    const fTierNum = BMYL.Constants.getForgeRank(r.tier);
    const mNote = addMastery(s, "forge", 18 + fTierNum * 14);
    BMYL.Audio.breakthrough();
    BMYL.State.addLog(s, `炉铸成功！得【${r.name}】${s.playstyle === "forge" ? "（炼器流9折）" : ""}，体魄永驻强化（熟练加成+${fRank.bonusPct}%），${mNote}，余灰+1。`, "epic");
    return { ok: true, msg: `铸成【${r.name}】！${mNote}` };
  }

  function startRecast(s, itemId) {
    if (s.furnace.recast && s.furnace.recast.itemId) return { ok: false, msg: "炉影淬丹槽已被占用，请先等待完成！" };
    if (s.furnace.insideWorld) return { ok: false, msg: "当前处于炉中界避祸，须先出炉方可淬丹！" };
    const info = BMYL.Catalog.items[itemId];
    if (!info || (s.items[itemId] || 0) < 1) return { ok: false, msg: "库存不足。" };
    if (!/^DAN-/.test(itemId) && info.cat !== "pill") {
      return { ok: false, msg: "丹炉只管丹与火！活草无法直接提纯或倍化，请炉解成药渣灰后入墙角药圃培育。" };
    }
    if (s.recastMarks && s.recastMarks[itemId]) return { ok: false, msg: "此丹已烙「炉影印」，遵循守恒不可二次强化！" };
    const rule = BMYL.Constants.RECAST_RULES[Math.min(4, info.tier || 1)] || BMYL.Constants.RECAST_RULES[1];
    if (s.furnace.wall <= rule.wallCost + 5) return { ok: false, msg: "炉壁耐久太低，强开淬丹恐炸炉！先温炉。" };
    if (rule.soulCost > 0 && (!s.laojun || s.laojun.sleeping || s.laojun.soul < rule.soulCost)) {
      return { ok: false, msg: `老君魂力不足（需 ${rule.soulCost}），请先投丹养魂！` };
    }
    s.items[itemId] -= 1;
    s.furnace.wall = Math.max(10, s.furnace.wall - rule.wallCost);
    if (rule.soulCost > 0) s.laojun.soul = Math.max(0, s.laojun.soul - rule.soulCost);
    s.furnace.recast = { itemId, daysLeft: rule.days, totalDays: rule.days, qtyOut: 1 };
    BMYL.Audio.alchemy();
    const msg = `投入【${info.name}】开启炉影淬丹！需 ${rule.days} 天去毒升品出炉×1极品（无倍化，炉壁-${rule.wallCost}）。`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  // v2.3 太上老君「养魂投丹」与 5 阶段天庭秘辛解锁（严防提前剧透）
  function feedLaojun(s, itemId) {
    if (!s.laojun || !s.laojun.awake) return { ok: false, msg: "太上老君尚未苏醒（完成第1章激活）。" };
    const info = BMYL.Catalog.items[itemId];
    if (!info || (s.items[itemId] || 0) < 1) return { ok: false, msg: "无此丹药可投喂。" };
    if (!/^DAN-/.test(itemId) && info.cat !== "pill") return { ok: false, msg: "老君只吸收丹药药韵，不吞生草铁块。" };
    s.items[itemId] -= 1;
    const soulGain = Math.min(35, 10 + (info.tier || 1) * 6);
    s.laojun.soul = Math.min(s.laojun.soulMax || 100, (s.laojun.soul || 0) + soulGain);
    s.laojun.sleeping = false;
    s.laojun.fedCount = (s.laojun.fedCount || 0) + 1;

    // 检查是否解锁下一阶段天庭秘辛
    const stages = BMYL.Constants.LAOJUN_LORE_STAGES || [];
    let newLore = null;
    for (const st of stages) {
      if (st.stage > (s.laojun.loreStage || 0) && s.level >= st.minLv && s.laojun.fedCount >= st.minFed) {
        s.laojun.loreStage = st.stage;
        newLore = st;
        break;
      }
    }
    BMYL.Audio.alchemy();
    let msg = `向小炉投入【${info.name}】供养师尊：老君魂力+${soulGain}（当前 ${s.laojun.soul}/${s.laojun.soulMax || 100}，已供 ${s.laojun.fedCount} 次）。`;
    if (newLore) msg += ` ★ 解锁秘辛【${newLore.title}】！`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg, newLore };
  }

  // v2.3 《五气归元轮转诀》主脉切换器
  function switchMeridianMode(s, modeKey) {
    const modes = BMYL.Constants.MERIDIAN_MODES || [];
    const target = modes.find(m => m.key === modeKey);
    if (!target) return { ok: false, msg: "未知脉法模式。" };
    if (s.level < target.minLv) {
      const hint = target.minLv === 10 ? "需筑基(Lv10)炼定脉转灵丹后开启单脉切换" : "需金丹(Lv19)后开启五脉齐开";
      return { ok: false, msg: `修为未至（${hint}）！` };
    }
    if (!s.meridian) s.meridian = { mode: "balance", tempDays: 0 };
    s.meridian.mode = modeKey;
    BMYL.Audio.click();
    const msg = `《五气归元轮转诀》切换至【${target.label}】：${target.desc}`;
    BMYL.State.addLog(s, msg, "good");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  function toggleInsideWorld(s) {
    if (!BMYL.State.isUnlocked(s, "furnace")) return { ok: false, msg: "尚未认主太清八卦炉！" };
    if (s.furnace.recast && s.furnace.recast.itemId && !s.furnace.insideWorld) {
      return { ok: false, msg: "炉中正在进行「炉影淬丹」，暂无法躲入炉中界！" };
    }
    s.furnace.insideWorld = !s.furnace.insideWorld;
    BMYL.Audio.shield();
    const msg = s.furnace.insideWorld
      ? "缩身遁入【炉中界】！隔绝神识搜魂，每10天财露-8、静修+25%（炉壁微耗-2）。"
      : "走出炉中界，重回现世山川。";
    BMYL.State.addLog(s, msg, "good");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  function resolvePact(s, choice) {
    if (!s.pact || s.pact.resolved) return { ok: false, msg: "无待结算约定。" };
    const curName = BMYL.Constants.getCurrencyName(s.level);
    const need = s.pact.targetQty || 10;
    const have = s.items[s.pact.targetItem] || 0;
    s.pact.resolved = true;
    s.pact.active = false;
    if (choice === "face") {
      if (have < need) return { ok: false, msg: `回春丹不足 ${need} 枚！` };
      s.items[s.pact.targetItem] -= need;
      s.exposure = Math.min(100, (s.exposure || 0) + 35);
      s.reputation = (s.reputation || 0) + 30;
      s.daoHeart.问 = +(s.daoHeart.问 + 0.5).toFixed(1);
      s.stones += 30;
      s.pact.outcome = "face";
      BMYL.State.addLog(s, `交丹之约：当众拍出十枚丹纹极品！狠打周衍脸面，声望+30、${curName}+30、财露+35！`, "epic");
      BMYL.State.recordChronicle(s, "立威", "百日交丹之约当众交出丹纹极品回春丹，狠打天序院周衍之脸，名动青云。");
      BMYL.State.save(s);
      return { ok: true, sceneKey: "ch2_slap", msg: "当众打脸成功！财露+35，小心暗巷截杀！" };
    }
    if (choice === "hide") {
      if (have < need) return { ok: false, msg: `回春丹不足 ${need} 枚！` };
      s.items[s.pact.targetItem] -= need;
      s.exposure = Math.min(100, (s.exposure || 0) + 6);
      s.daoHeart.容 = +(s.daoHeart.容 + 0.5).toFixed(1);
      s.stones += 12;
      s.pact.outcome = "hide";
      BMYL.State.addLog(s, `交丹之约：只交上品丹藏拙过关！${curName}+12、财露仅+6，稳妥保命。`, "good");
      BMYL.State.recordChronicle(s, "藏拙", "百日交丹之约低调交丹保全青云宗，未显锋芒。");
      BMYL.State.save(s);
      return { ok: true, msg: "藏拙稳妥过关！财露+6，青云宗保住了。" };
    }
    // 赔货币过关
    const pay = Math.min(s.stones, 18);
    s.stones -= pay;
    s.pact.outcome = "pay";
    s.exposure = Math.max(0, (s.exposure || 0) - 5);
    BMYL.State.addLog(s, `交丹不足，忍痛赔出${curName} ${pay} 勉强保住山门，记下这笔账！`, "warn");
    BMYL.State.save(s);
    return { ok: true, msg: `赔${curName} ${pay} 保住山门，卧薪尝胆！` };
  }

  // 多轮实时竞价拍卖会（NPC 抬价 + 加价 / 抢拍 / 放弃 + 散场黑吃黑！）
  function startAuctionBid(s, lotId) {
    if (s.mode === "canon" && s.chapter < 6 && s.level < 11) return { ok: false, msg: "坊市拍卖行尚未开放（第6章或筑基Lv11后开启）。" };
    const lot = BMYL.Constants.AUCTION_LOTS.find(x => x.id === lotId);
    if (!lot) return { ok: false, msg: "无此拍品。" };
    const rival = BMYL.Constants.AUCTION_RIVALS[Math.floor(Math.random() * BMYL.Constants.AUCTION_RIVALS.length)];
    s.auctionBid = { lotId: lot.id, name: lot.name, curPrice: Math.max(5, Math.round(lot.price * 0.85)), round: 1, maxRounds: 3, rival, playerHigh: false };
    BMYL.Audio.click();
    return { ok: true, msg: `【${lot.name}】起拍价 ${s.auctionBid.curPrice}！${rival} 正虎视眈眈。` };
  }

  function raiseAuctionBid(s, extraPct = 0.2) {
    const bid = s.auctionBid;
    if (!bid) return { ok: false, msg: "当前无进行中的竞拍。" };
    const nextPrice = Math.max(bid.curPrice + 2, Math.round(bid.curPrice * (1 + extraPct)));
    const curName = BMYL.Constants.getCurrencyName(s.level);
    if (s.stones < nextPrice) return { ok: false, msg: `${curName}不足（需 ${nextPrice}）！` };
    bid.curPrice = nextPrice;
    bid.playerHigh = true;
    // NPC 抬价判定
    if (bid.round < bid.maxRounds && Math.random() < 0.65) {
      const rivalRaise = Math.max(2, Math.round(bid.curPrice * 0.14));
      bid.curPrice += rivalRaise;
      bid.round += 1;
      bid.playerHigh = false;
      BMYL.State.save(s);
      return { ok: true, done: false, msg: `${bid.rival} 冷笑加价至 ${bid.curPrice} ${curName}！（第 ${bid.round}/${bid.maxRounds} 轮）` };
    }
    // 落槌成交！
    const lot = BMYL.Constants.AUCTION_LOTS.find(x => x.id === bid.lotId);
    s.stones -= nextPrice;
    const notes = lot ? applyEffect(s, lot.reward) : [];
    if (lot && lot.exposure > 0) s.exposure = Math.min(100, (s.exposure || 0) + lot.exposure);
    const wonName = bid.name;
    s.auctionBid = null;
    const ambush = !s.furnace.insideWorld && (s.exposure || 0) >= 55 && Math.random() < 0.45;
    BMYL.Audio.seal();
    BMYL.State.addLog(s, `拍卖落槌！${nextPrice} ${curName} 拍得【${wonName}】！${notes.join("，")}`, "epic");
    BMYL.State.save(s);
    return { ok: true, done: true, ambush, msg: `恭喜拍得【${wonName}】（-${nextPrice}${curName}）！` };
  }

  function cancelAuctionBid(s) {
    s.auctionBid = null;
    return { ok: true, msg: "已放弃本轮竞拍。" };
  }

  // 推进五位道侣/挚友 4 阶段独立情缘/羁绊支线（完成后反哺终战与团队！）
  function advanceCompanionQuest(s, compId) {
    const q = (BMYL.CompanionQuests || {})[compId];
    if (!q) return { ok: false, msg: "无此同行者支线。" };
    if (!s.companions.includes(compId)) return { ok: false, msg: `【${q.name}】尚未入队。` };
    if (!s.compStage) s.compStage = {};
    const cur = s.compStage[compId] || 0;
    const next = q.stages[cur];
    if (!next) return { ok: false, msg: `【${q.name}】四阶段支线已全部圆满！` };
    if (s.level < next.minLv) return { ok: false, msg: `须达到 Lv${next.minLv} 方可开启第 ${next.stage} 阶段【${next.title}】。` };
    const curName = BMYL.Constants.getCurrencyName(s.level);
    if (s.stones < next.costStones) return { ok: false, msg: `${curName}不足（需 ${next.costStones}）。` };
    s.stones -= next.costStones;
    s.compStage[compId] = cur + 1;
    const notes = applyEffect(s, next.reward);
    if (next.reward && next.reward.flames) {
      next.reward.flames.forEach(fid => { if (!s.flames.includes(fid)) s.flames.push(fid); });
    }
    BMYL.Audio.breakthrough();
    BMYL.State.addLog(s, `【${q.name}】支线 ${next.stage}/4「${next.title}」完成！${notes.join("，")}`, "epic");
    BMYL.State.recordChronicle(s, "情缘", `${q.name}支线·${next.title}：${next.text}`);
    BMYL.State.save(s);
    return { ok: true, stage: next, msg: `完成【${q.name} · ${next.title}】（${cur + 1}/4）！` };
  }

  // 宗门 / 家族具名弟子管理（招收/改岗/派遣限级秘境谷30天历练）
  function recruitDisciple(s) {
    if (!s.sect || !s.sect.unlocked) return { ok: false, msg: "须先开山立宗（或卷三万炉宗开启后）方可招收弟子！" };
    if ((s.disciples || []).length >= 12) return { ok: false, msg: "当前具名弟子槽位已满（12/12）。" };
    const cost = 18;
    if (s.stones < cost) return { ok: false, msg: `招徒盘缠不足（需 ${cost}）。` };
    s.stones -= cost;
    const sn = BMYL.Constants.DISCIPLE_SURNAMES;
    const gn = BMYL.Constants.DISCIPLE_GIVEN;
    const name = sn[Math.floor(Math.random() * sn.length)] + gn[Math.floor(Math.random() * gn.length)];
    const roots = ["五行杂脉", "三灵根", "双灵根", "火木灵根", "金土灵根"];
    const d = {
      id: "D_" + Date.now().toString(36) + Math.floor(Math.random() * 99),
      name,
      root: roots[Math.floor(Math.random() * roots.length)],
      lv: Math.max(1, Math.min(s.level, Math.round(1 + Math.random() * 8))),
      role: "herb",
      loyalty: 75 + Math.floor(Math.random() * 20),
      stipend: 2,
      dispatch: null
    };
    s.disciples.push(d);
    BMYL.Audio.click();
    const msg = `收录具名弟子【${d.name}】（${d.root} · Lv${d.lv}），每30天月俸 ${d.stipend}。`;
    BMYL.State.addLog(s, msg, "good");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  function setDiscipleRole(s, discId, roleKey) {
    const d = (s.disciples || []).find(x => x.id === discId);
    if (!d) return { ok: false, msg: "未找到弟子。" };
    if (d.dispatch) return { ok: false, msg: "弟子正在秘境谷历练中！" };
    d.role = roleKey;
    BMYL.State.save(s);
    return { ok: true, msg: `已安排【${d.name}】负责${(BMYL.Constants.DISCIPLE_ROLES.find(r => r.key === roleKey) || {}).name || roleKey}。` };
  }

  function dispatchDisciple(s, discId, valleyId) {
    const d = (s.disciples || []).find(x => x.id === discId);
    const v = BMYL.Constants.SECRET_VALLEYS.find(x => x.id === valleyId);
    if (!d || !v) return { ok: false, msg: "参数无效。" };
    if (d.dispatch) return { ok: false, msg: "弟子已在历练中。" };
    if (d.lv < v.minLv || d.lv > v.maxLv) return { ok: false, msg: `弟子 Lv${d.lv} 不符合 ${v.name}(Lv${v.minLv}–${v.maxLv}) 门禁！` };
    if (s.stones < v.costStones) return { ok: false, msg: `派遣路费不足（需 ${v.costStones}）。` };
    s.stones -= v.costStones;
    d.dispatch = { valleyId, daysLeft: 30 };
    BMYL.Audio.click();
    const msg = `已派遣【${d.name}】进入【${v.name}】历练，30 天后携内丹与灵草归来！`;
    BMYL.State.addLog(s, msg, "good");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  function buyAuctionLot(s, lotId) {
    if (s.mode === "canon" && s.chapter < 6 && s.level < 11) return { ok: false, msg: "坊市拍卖行尚未开放（第6章或筑基Lv11后开启）。" };
    const curName = BMYL.Constants.getCurrencyName(s.level);
    const lot = BMYL.Constants.AUCTION_LOTS.find(x => x.id === lotId);
    if (!lot) return { ok: false, msg: "无此拍品。" };
    if (s.stones < lot.price) return { ok: false, msg: `${curName}不足（需 ${lot.price}）！` };
    s.stones -= lot.price;
    const notes = applyEffect(s, lot.reward);
    if (lot.exposure > 0) s.exposure = Math.min(100, (s.exposure || 0) + lot.exposure);
    const msg = `拍得【${lot.name}】！${notes.join("，")}`;
    BMYL.State.addLog(s, msg, "epic");
    const ambush = !s.furnace.insideWorld && (s.exposure || 0) >= 55 && Math.random() < 0.45;
    BMYL.State.save(s);
    return { ok: true, msg, ambush };
  }

  function consignPillAuction(s, pillId = "DAN-001") {
    if (s.mode === "canon" && s.chapter < 6 && s.level < 11) return { ok: false, msg: "坊市拍卖行尚未开放（第6章或筑基Lv11后开启）。" };
    const curName = BMYL.Constants.getCurrencyName(s.level);
    const info = BMYL.Catalog.items[pillId];
    if (!info || (s.items[pillId] || 0) < 1) return { ok: false, msg: `需至少 1 枚【${info ? info.name : pillId}】！` };
    s.items[pillId] -= 1;
    const rankMul = (s.alchemistRank || 0) >= 3 ? 1.15 : 1.0;
    // 对标《聚宝仙盆》拍卖铁律：寄拍成交扣除 5% 居间手续费！
    const gross = Math.max(10, Math.round((info.eq || 6) * 2.6 * rankMul));
    const fee = Math.max(1, Math.round(gross * 0.05));
    const net = gross - fee;
    s.stones += net;
    s.exposure = Math.min(100, (s.exposure || 0) + 16);
    BMYL.State.addLog(s, `拍卖寄售极品【${info.name}】成交 ${gross} ${curName}，扣 5% 居间费 ${fee}，实得 ${net} ${curName}（财露+16）。`, "epic");
    const ambush = (s.exposure || 0) >= 60 && Math.random() < 0.42;
    BMYL.State.save(s);
    return { ok: true, gross, fee, net, msg: `成交 ${gross} ${curName}，扣 5% 居间费 ${fee}，实得 +${net} ${curName}！（财露+16）`, ambush };
  }

  // 吞火进化主修功法（06 号圣经）
  function fuseFlameIntoTech(s, flameId) {
    if (!s.flames.includes(flameId)) return { ok: false, msg: "尚未收服此奇焰/源火。" };
    if (s.fusedFlames.includes(flameId)) return { ok: false, msg: "此焰已融入主修功法！" };
    const fObj = BMYL.Catalog.FLAMES.find(x => x.id === flameId);
    const needBody = 20 + s.fusedFlames.length * 16;
    if (s.body.筋骨 < needBody) return { ok: false, msg: `炼体不足（需筋骨 ≥ ${needBody}），强融恐被火毒焚脉！` };
    s.fusedFlames.push(flameId);
    const count = s.fusedFlames.length;
    const stage = BMYL.Constants.EVOLVE_STAGES.slice().reverse().find(st => count >= st.minFlames) || BMYL.Constants.EVOLVE_STAGES[0];
    s.techName = stage.name;
    s.techConv = stage.conv;
    const std = BMYL.Math.getStdBody(s.level);
    const cb = BMYL.Constants.getCultBase(s.level);
    const bGain = Math.max(6, Math.round(std * 0.12));
    const spGain = Math.max(5, Math.round(std * 0.10));
    const expGain = Math.max(60 + count * 80, Math.round(cb * 1.2));
    s.body.筋骨 += bGain;
    s.body.神魂 += spGain;
    s.exp += expGain;
    checkAutoLevelUp(s);
    BMYL.Audio.breakthrough();
    const msg = `成功融炼【${fObj ? fObj.name : flameId}】！主修进化为 ${stage.grade}·${stage.name}（转化率 ${stage.conv}×）！`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg, stage };
  }

  // 圣丹城【万卷碑】撰写并刻录丹文（五品及以上硬性留痕门槛，对标《聚宝仙盆》！）
  function engraveDanWen(s) {
    if (s.mode === "canon" && s.chapter < 6 && s.level < 11) return { ok: false, msg: "丹师公会尚未开放。" };
    if ((s.alchemistRank || 0) < 4 && s.level < 41) {
      return { ok: false, msg: "须达四品丹王或化神期（Lv41+），方有资格向【万卷碑】投递丹文心得！" };
    }
    const cur = s.danWenCount || 0;
    const essCost = 60 * (cur + 1);
    if ((s.ess || 0) < essCost) {
      return { ok: false, msg: `道源不足（刻录第 ${cur + 1} 篇丹文需 ${BMYL.Constants.fmtNum(essCost)} 道源，当前 ${BMYL.Constants.fmtNum(s.ess || 0)}）。` };
    }
    s.ess -= essCost;
    s.danWenCount = cur + 1;
    s.reputation = (s.reputation || 0) + 20;
    const bonusExp = Math.round(BMYL.Constants.getCultBase(s.level) * 0.35);
    s.exp += bonusExp;
    checkAutoLevelUp(s);
    BMYL.Audio.seal();
    const msg = `第 ${s.danWenCount} 篇丹道心得获评刻入【万卷碑】！声望+20，修为+${BMYL.Constants.fmtNum(bonusExp)}！`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg, count: s.danWenCount };
  }

  // 丹师公会 1–9 品认证（对标《聚宝仙盆》：逐级考核 + 官方试材实考 + 万卷碑丹文留痕！）
  function certifyAlchemist(s, targetRank) {
    if (s.mode === "canon" && s.chapter < 6 && s.level < 11) return { ok: false, msg: "丹师公会尚未开放（第6章或筑基Lv11后开启）。" };
    const def = BMYL.Constants.ALCHEMIST_RANKS.find(r => r.rank === targetRank);
    if (!def) return { ok: false, msg: "无此丹师品阶。" };
    if ((s.alchemistRank || 0) >= targetRank) return { ok: false, msg: "已获此品阶认证。" };
    if (targetRank > (s.alchemistRank || 0) + 1) return { ok: false, msg: "公会铁律：须一品一品逐级认证，严禁跳级！" };
    const curName = BMYL.Constants.getCurrencyName(s.level);
    if (def.cur && def.cur !== curName && BMYL.Constants.getWorldOrder(def.cur === "神晶" ? "神界" : def.cur === "仙玉" ? "仙界" : "人界") > BMYL.Constants.getWorldOrder(BMYL.Constants.getWorldForLevel(s.level))) {
      return { ok: false, msg: `此品阶需先飞升至对应界域（货币：${def.cur}）！` };
    }
    if (def.minLv && s.level < def.minLv) return { ok: false, msg: `境界不足！须至少达 Lv${def.minLv} 后再应考【${def.name}】。` };
    // 实考丹药/条件校验（1~3 品耗用试丹作为公会当场开炉检验凭证）
    if (targetRank === 1 && (s.items["DAN-001"] || 0) < 2) return { ok: false, msg: "实考要求：请先备齐 一品【青芜回春丹】×2 作为试丹！" };
    if (targetRank === 2 && (s.items["DAN-009"] || 0) < 1) return { ok: false, msg: "实考要求：请先备齐 二品【锻骨丹】×1 作为试丹！" };
    if (targetRank === 3 && (s.items["DAN-025"] || 0) < 1) return { ok: false, msg: "实考要求：请先备齐 三品【金纹破境丹】×1 作为试丹！" };
    if (targetRank === 4 && (s.fusedFlames || []).length < 1) return { ok: false, msg: "实考要求：四品丹王须先融炼至少 1 道奇焰！" };
    if (targetRank === 5 && (!s.spiritAttack || !s.spiritAttack.huafanDone)) return { ok: false, msg: "实考要求：五品丹皇须先完成【化凡悟道】！" };
    if (targetRank === 6 && s.furnace.tierKey === "fan") return { ok: false, msg: "实考要求：六品丹尊须先将八卦炉升至【灵炉】以上！" };
    if (def.danWenReq && (s.danWenCount || 0) < def.danWenReq) {
      return { ok: false, msg: `留痕未满！应考【${def.name}】须于【万卷碑】刻录丹文 ≥ ${def.danWenReq} 篇（当前 ${s.danWenCount || 0} 篇）。` };
    }
    if ((s.body.神魂 || 0) < def.spiritReq) return { ok: false, msg: `神念（神魂）不足！需 ≥ ${BMYL.Constants.fmtNum(def.spiritReq)}（当前 ${BMYL.Constants.fmtNum(s.body.神魂)}）。` };
    if (s.stones < def.stonesFee) return { ok: false, msg: `官方试材与认证费不足（需 ${BMYL.Constants.fmtNum(def.stonesFee)} ${def.cur || curName}）。` };
    // 实考耗材结算
    if (targetRank === 1) s.items["DAN-001"] -= 2;
    else if (targetRank === 2) s.items["DAN-009"] -= 1;
    else if (targetRank === 3) s.items["DAN-025"] -= 1;
    s.stones -= def.stonesFee;
    s.alchemistRank = targetRank;
    s.reputation = (s.reputation || 0) + def.rep;
    s.exposure = Math.min(100, (s.exposure || 0) + 10);
    BMYL.Audio.breakthrough();
    const msg = `实考大典通过！晋升【${def.name}】（声望+${def.rep}，财露+10）！`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  // 限级秘境谷探索（P3 多层深入：1外围 / 2深处 / 3核心禁地 + beast 流派额外兽核！）
  function enterSecretValley(s, valleyId, depth = 1) {
    const v = BMYL.Constants.SECRET_VALLEYS.find(x => x.id === valleyId);
    if (!v) return { ok: false, msg: "未知秘境谷。" };
    if (s.level < v.minLv || s.level > v.maxLv) {
      return { ok: false, msg: `门禁阻拦！【${v.name}】仅限 Lv${v.minLv}–${v.maxLv} 修士进入（当前 Lv${s.level}）。` };
    }
    const d = Math.max(1, Math.min(3, depth));
    const fee = Math.round(v.costStones * (1 + (d - 1) * 0.6));
    const curName = BMYL.Constants.getCurrencyName(s.level);
    if (s.stones < fee) return { ok: false, msg: `入谷费不足（需 ${fee} ${curName}）。` };
    s.stones -= fee;
    const petB = BMYL.Math.getPetBonuses(s);
    const coreQty = 1 + (d >= 3 ? 1 : 0) + (s.playstyle === "beast" ? 1 : 0);
    const herbQty = 2 + d + (petB.dropPct > 0.15 ? 1 : 0);
    s.items[v.coreDrop] = (s.items[v.coreDrop] || 0) + coreQty;
    s.items[v.herbDrop] = (s.items[v.herbDrop] || 0) + herbQty;
    s.valleyRuns[valleyId] = (s.valleyRuns[valleyId] || 0) + 1;
    const coreInfo = BMYL.Catalog.items[v.coreDrop];
    const herbInfo = BMYL.Catalog.items[v.herbDrop];
    const expGain = (60 + s.level * 12) * d;
    s.exp += expGain;
    checkAutoLevelUp(s);
    const dName = ["", "外围", "深处", "核心禁地"][d];
    const msg = `探秘【${v.name}·${dName}】归来！获 ${coreInfo ? coreInfo.name : v.coreDrop}×${coreQty}、${herbInfo ? herbInfo.name : v.herbDrop}×${herbQty}、修为+${expGain}！`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    const combatChance = d === 1 ? 0.45 : d === 2 ? 0.68 : 0.9;
    return { ok: true, msg, combat: Math.random() < combatChance ? BMYL.Enemies.makeExploreEncounter(BMYL.Constants.LOCATIONS[0], Math.max(v.minLv, s.level + d - 1)) : null };
  }

  // 丹灵小满道德抉择（卷二第 7 章）
  function resolveXiaoman(s, choice) {
    if (s.mode === "canon" && s.chapter < 7 && s.level < 15) return { ok: false, msg: "尚未抵达地火窟遇小满（第7章开启）。" };
    if (s.xiaoman !== "unknown") return { ok: false, msg: "小满之事已定。" };
    if (choice === "save") {
      s.xiaoman = "saved";
      s.karma.merit += 12;
      s.daoHeart.护 = +(s.daoHeart.护 + 1.0).toFixed(1);
      s.status.pillToxin = 0;
      if (!s.pets.includes("LT-01")) s.pets.push("LT-01");
      BMYL.State.addLog(s, "护下丹灵小满！她留守丹房清丹毒稳九转，功德+12，道心·护+1！", "epic");
      BMYL.State.recordChronicle(s, "抉择", "地火窟护住九转孕灵丹化形之丹灵小满，丹心不灭。");
      BMYL.State.save(s);
      return { ok: true, msg: "小满笑着抱住炉沿！全队丹毒清零，丹房驻守+1！" };
    }
    s.xiaoman = "devoured";
    s.karma.debt += 15;
    s.body.丹田 += 18;
    s.body.神魂 += 8;
    s.daoHeart.问 = +(s.daoHeart.问 + 0.5).toFixed(1);
    BMYL.State.addLog(s, "强吞九转丹核……丹田+18、神魂+8，却永失丹灵小满，业力+15！", "warn");
    BMYL.State.recordChronicle(s, "抉择", "吞噬九转丹核换取巨额承载，苏青梧沉默许久。");
    BMYL.State.save(s);
    return { ok: true, msg: "丹田暴涨+18！但业力+15，丹灵小满已消散。" };
  }

  // 多色丹雷互动结算（06 号圣经）
  function resolvePillThunder(s, choice, pillId, pillName, colors) {
    const st = BMYL.Math.calcStats(s);
    if (choice === "tank") {
      const dmg = Math.max(10, Math.round(st.hpMax * Math.min(0.45, 0.12 + colors * 0.06)));
      s.hp = Math.max(1, s.hp - dmg);
      s.items[pillId] = (s.items[pillId] || 0) + 1;
      s.insightBonus = Math.min(20, (s.insightBonus || 0) + 2);
      s.reputation = (s.reputation || 0) + colors * 8;
      BMYL.State.addLog(s, `硬扛 ${colors} 色丹雷！气血-${dmg}，多得无瑕【${pillName}】×1、悟性+2！`, "epic");
      BMYL.State.save(s);
      return { ok: true, msg: `硬扛成功！获额外【${pillName}】×1、声望+${colors * 8}！` };
    }
    if (choice === "absorb") {
      const wallGain = 10 + colors * 4;
      s.furnace.wall = Math.min(s.furnace.wallMax, s.furnace.wall + wallGain);
      s.ess += 15 + colors * 8;
      BMYL.State.addLog(s, `引八卦炉吞噬 ${colors} 色丹雷淬壁！炉壁+${wallGain}、道源+${15 + colors * 8}！`, "epic");
      BMYL.State.save(s);
      return { ok: true, msg: `炉壁淬炼+${wallGain}，道源+${15 + colors * 8}！` };
    }
    s.items[pillId] = Math.max(0, (s.items[pillId] || 0) - 1);
    BMYL.State.addLog(s, `放弃一枚【${pillName}】避开丹雷，平安无事。`, "good");
    BMYL.State.save(s);
    return { ok: true, msg: "弃丹避雷，全身而退。" };
  }

  // 地火炼气塔闯关（06 号圣经：深层灵气翻倍，硬验境界+炼体+神念！）
  function climbPagoda(s, floor) {
    if (s.mode === "canon" && s.chapter < 8 && s.level < 15) return { ok: false, msg: "炼气塔尚未开放（第8章或 Lv15 后开启）。" };
    const f = BMYL.Constants.PAGODA_FLOORS.find(x => x.floor === floor);
    if (!f) return { ok: false, msg: "无此塔层。" };
    if (floor > (s.pagodaBest || 0) + 1) return { ok: false, msg: `请先闯过第 ${(s.pagodaBest || 0) + 1} 层！` };
    if (s.body.筋骨 < f.bodyReq || s.body.神魂 < f.spiritReq) {
      return { ok: false, msg: `难以扛住地火心魔！需筋骨 ≥ ${f.bodyReq}、神魂 ≥ ${f.spiritReq}（当前 ${s.body.筋骨}/${s.body.神魂}）。` };
    }
    s.pagodaBest = Math.max(s.pagodaBest || 0, floor);
    s.exp += f.expBonus;
    s.ess += f.essGain;
    const std = BMYL.Math.getStdBody(s.level);
    const gStat = Math.max(f.floor * 2, Math.round(std * (0.04 + f.floor * 0.01)));
    s.body.筋骨 += gStat; s.body.神魂 += gStat;
    checkAutoLevelUp(s);
    BMYL.Audio.breakthrough();
    const msg = `闯过炼气塔【${f.name}】！修为+${BMYL.Constants.fmtNum(f.expBonus)}、道源+${f.essGain}、筋骨/神魂各+${BMYL.Constants.fmtNum(gStat)}！`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  // 强榜擂台挑战（06 号圣经：硬验开放门槛与真实境界！）
  function challengeArena(s, rank) {
    if (s.mode === "canon" && s.chapter < 8 && s.level < 15) return { ok: false, msg: "强榜擂台尚未开放（第8章或 Lv15 后开启）。" };
    const entry = BMYL.Constants.ARENA_RANKINGS.find(r => r.rank === rank);
    if (!entry) return { ok: false, msg: "无此榜单对手。" };
    if (s.arenaBeaten.includes(rank)) return { ok: false, msg: "已击败此强榜高手！" };
    if (s.level + 2 < entry.lv) return { ok: false, msg: `对手强横（Lv${entry.lv}），建议先升至 Lv${entry.lv - 2} 以上再战！` };
    const curName = BMYL.Constants.getCurrencyName(s.level);
    s.arenaBeaten.push(rank);
    s.stones += entry.rewardStones;
    if (s.sect) s.sect.incense = (s.sect.incense || 0) + entry.rewardIncense;
    s.reputation = (s.reputation || 0) + 15;
    BMYL.Audio.breakthrough();
    const msg = `强榜击败【${entry.name}】！晋升第 ${rank} 名，${curName}+${entry.rewardStones}、香火+${entry.rewardIncense}！`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  // 宗门职位晋升（03 号圣经：根据香火愿力晋级分红）
  function promoteSectRole(s) {
    const roles = BMYL.Constants.SECT_ROLES;
    const curIdx = Math.max(0, roles.findIndex(r => r.name === s.sect.role || r.key === s.sect.role));
    const next = roles[curIdx + 1];
    if (!next) return { ok: false, msg: "已登宗门最高掌门之位！" };
    if ((s.sect.incense || 0) < next.minIncense) {
      return { ok: false, msg: `香火愿力不足（晋升【${next.name}】需 ${next.minIncense}，当前 ${s.sect.incense || 0}）。` };
    }
    s.sect.role = next.name;
    BMYL.Audio.breakthrough();
    const msg = `晋升万炉宗【${next.name}】！享收益分成：${next.share}！`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  // 元婴圆满「化凡悟道」凝意境（05 号圣经：破化神必考！放下偏门极境！）
  function completeHuafan(s, domainKey) {
    if (s.mode === "canon" && s.chapter < 10 && s.level < 40) return { ok: false, msg: "道行未至元婴圆满（需第10章或 Lv40）！" };
    const def = BMYL.Constants.HUAFAN_DOMAINS.find(d => d.key === domainKey);
    if (!def) return { ok: false, msg: "未知意境。" };
    s.spiritAttack.huafanDone = true;
    s.spiritAttack.domain = domainKey;
    s.status.heartDemon = 0;
    s.body.神魂 += 16;
    s.insightBonus = Math.min(20, (s.insightBonus || 0) + 4);
    BMYL.Audio.breakthrough();
    BMYL.State.addLog(s, `化凡悟道圆满！放下偏门极境戾气，凝成【${def.name}】（心魔清零、神魂+16）！`, "epic");
    BMYL.State.recordChronicle(s, "悟道", `封存修为历练红尘${def.role}，悟出「${def.name}」，化神门槛洞开！`);
    BMYL.State.save(s);
    return { ok: true, msg: `凝成【${def.name}】！现在可以突破化神了！` };
  }

  function nurtureSectSpirit(s) {
    if (!s.sect || !s.sect.unlocked) return { ok: false, msg: "尚未开山立宗！" };
    const ashNeed = 2, stoneNeed = 15 * (s.sect.spiritLv || 1);
    const curName = BMYL.Constants.getCurrencyName(s.level);
    if ((s.items["HUI-01"] || 0) < ashNeed || s.stones < stoneNeed) return { ok: false, msg: `需太清炉灰×${ashNeed} + ${curName}×${stoneNeed}！` };
    s.items["HUI-01"] -= ashNeed;
    s.stones -= stoneNeed;
    s.sect.spiritLv = Math.min(5, (s.sect.spiritLv || 1) + 1);
    s.sect.incense = (s.sect.incense || 0) + 80;
    BMYL.Audio.breakthrough();
    BMYL.State.save(s);
    return { ok: true, msg: `护山祭灵升至 ${s.sect.spiritLv} 阶！香火反哺倍率升至 ${BMYL.Math.getIncenseMul(s)}×！` };
  }

  function brewPill(s, pillId, useCoreId = null) {
    const pill = BMYL.Catalog.items[pillId];
    if (!pill || pill.cat !== "pill" || !pill.recipe) return { ok: false, msg: "无此丹方。" };
    const fTier = BMYL.Constants.FURNACE_TIERS.find(t => t.key === s.furnace.tierKey) || BMYL.Constants.FURNACE_TIERS[0];
    if (pill.tier > fTier.maxPillTier) return { ok: false, msg: `炉阶不足（当前最高 ${fTier.maxPillTier} 转）。` };
    if (!(s.unlockedRecipes || []).includes(pillId) && !pill.breakthrough) {
      return { ok: false, msg: "尚未参悟该丹方玉简！请前往坊市玉简坊购得。" };
    }
    for (const [matId, qty] of Object.entries(pill.recipe)) {
      if ((s.items[matId] || 0) < qty) return { ok: false, msg: `缺材：${(BMYL.Catalog.items[matId] || {}).name || matId}×${qty}` };
    }
    let coreObj = null;
    if (useCoreId && (s.items[useCoreId] || 0) >= 1) {
      coreObj = BMYL.Catalog.items[useCoreId];
      s.items[useCoreId] -= 1;
    }
    for (const [matId, qty] of Object.entries(pill.recipe)) s.items[matId] -= qty;
    const hasDan = s.furnace.seals.includes("dan");
    const spNeed = pill.tier * 12;
    const sp = s.body.神魂 || 20;
    const grade = hasDan ? (sp >= spNeed ? BMYL.Constants.QUALITY_GRADES[3] : BMYL.Constants.QUALITY_GRADES[2])
      : (sp >= spNeed ? BMYL.Constants.QUALITY_GRADES[1] : BMYL.Constants.QUALITY_GRADES[0]);
    const spiritLvBonus = sp >= spNeed ? 1 : 0;
    const coreBonus = coreObj ? (coreObj.age >= 10000 ? 3 : coreObj.age >= 1000 ? 2 : 1) : 0;
    const psDan = s.playstyle === "alchemy" ? 1 : 0;
    const petDan = BMYL.Math.getPetBonuses(s).healPct > 0 ? 1 : 0;
    const alRank = BMYL.Constants.getMasteryRank((s.mastery && s.mastery.alchemy) || 0);
    const extraByMastery = alRank.bonusPct > 0 && Math.random() < (alRank.bonusPct / 100) ? 1 : 0;
    const qtyOut = (hasDan ? (2 + (spiritLvBonus && Math.random() < 0.25 ? 1 : 0)) : 1) + coreBonus + psDan + extraByMastery;
    s.items[pillId] = (s.items[pillId] || 0) + qtyOut;
    s.items["HUI-01"] = (s.items["HUI-01"] || 0) + 1;
    const toxGain = s.xiaoman === "saved" ? 0.25 : Math.max(0.10, (0.5 - petDan * 0.15) * (1 - alRank.bonusPct / 200));
    s.estate.turbidity = +(s.estate.turbidity + toxGain).toFixed(1);
    const std = BMYL.Math.getStdBody(s.level);
    const cb = BMYL.Constants.getCultBase(s.level);
    const brewExp = Math.max(18 + pill.tier * 14 + coreBonus * 25, Math.round(cb * (0.14 + pill.tier * 0.06)));
    s.exp += brewExp;
    s.craftedRecipes = s.craftedRecipes || {};
    let brewSpNote = "";
    if (!s.craftedRecipes[pillId]) {
      s.craftedRecipes[pillId] = true;
      const spGain = Math.max(2 * pill.tier, Math.round(std * (0.015 + pill.tier * 0.015)));
      s.body.神魂 += spGain;
      brewSpNote = `、首炼悟火神魂+${BMYL.Constants.fmtNum(spGain)}`;
    }
    const mNote = addMastery(s, "alchemy", 12 + pill.tier * 8 + coreBonus * 6);
    checkAutoLevelUp(s);
    BMYL.Audio.alchemy();
    const gradeLabel = `${grade.name}${grade.key === "ji" ? "丹纹(低毒)" : `(${grade.recoil})`}`;
    const msg = `丹印成丹！得${gradeLabel}【${pill.name}】×${qtyOut}${coreObj ? `（融入${coreObj.name}！）` : ""}，修为+${BMYL.Constants.fmtNum(brewExp)}${brewSpNote}，${mNote}。`;
    BMYL.State.addLog(s, msg, "good");
    // 4转以上或千年+兽核炼丹触发多色丹雷！
    let thunder = null;
    if (pill.tier >= 4 || (coreObj && coreObj.age >= 1000)) {
      const colors = (coreObj && coreObj.age >= 10000) ? 5 : (pill.tier >= 6 || (coreObj && coreObj.age >= 1000)) ? 3 : 1;
      thunder = { pillId, pillName: pill.name, colors };
    }
    return { ok: true, msg, thunder };
  }

  function salvageItem(s, itemId) {
    const info = BMYL.Catalog.items[itemId];
    if (!info || (s.items[itemId] || 0) <= 0) return { ok: false, msg: "库存不足。" };
    s.items[itemId] -= 1;
    const bonus = (s.location === "guixu" ? 1.5 : 1.0) * (s.playstyle === "forge" ? 1.15 : 1.0);
    const essGain = Math.max(1, Math.round(info.eq * 0.78 * bonus));
    s.ess += essGain;
    s.items["HUI-01"] = (s.items["HUI-01"] || 0) + 1;
    if (info.cat === "mat") s.items["HUI-03"] = (s.items["HUI-03"] || 0) + 1;
    BMYL.Audio.hit(false);
    const msg = `炉解【${info.name}】→ 道源+${essGain}，太清炉灰+1${info.cat === "mat" ? "、矿渣灰+1" : ""}。`;
    BMYL.State.addLog(s, msg, "good");
    return { ok: true, msg };
  }

  function warmFurnace(s) {
    const fTier = BMYL.Constants.FURNACE_TIERS.find(t => t.key === s.furnace.tierKey) || BMYL.Constants.FURNACE_TIERS[0];
    const cap = s.chapter < 9 ? 70 : fTier.maxWall;
    if (s.furnace.wall >= cap) return { ok: false, msg: s.chapter < 9 ? "炉壁当前最多温至 70，须第9章谢观澜精修！" : "炉壁完好无损！" };
    if ((s.items["CAI-001"] || 0) < 2 || s.stones < 1) return { ok: false, msg: `需炉材×2 + ${BMYL.Constants.getCurrencyName(s.level)}×1。` };
    s.items["CAI-001"] -= 2; s.stones -= 1;
    const fMul = s.playstyle === "forge" ? 1.15 : 1.0;
    s.furnace.wall = Math.min(cap, s.furnace.wall + Math.round(fTier.warmGain * fMul));
    s.items["HUI-01"] = (s.items["HUI-01"] || 0) + 1;
    s.items["HUI-02"] = (s.items["HUI-02"] || 0) + 1;
    BMYL.Audio.shield();
    return { ok: true, msg: `温炉完毕，炉壁升至 ${s.furnace.wall}/${fTier.maxWall}，得【太清炉灰·炉壁灰】+1。` };
  }

  function useItem(s, itemId) {
    const info = BMYL.Catalog.items[itemId];
    if (!info || (s.items[itemId] || 0) <= 0 || !info.effect) return { ok: false, msg: "不可服用。" };
    s.items[itemId] -= 1;
    const eff = Object.assign({}, info.effect);
    // 炼体防爆体检测（05 号圣经：人身如炉，筋骨不够硬吃高转丹会震伤！）
    if (info.cat === "pill" && (info.tier || 1) >= 2 && s.body.筋骨 < (info.tier - 1) * 28) {
      eff.loadPct = (eff.loadPct || 0) + 0.25;
      BMYL.State.addLog(s, `炼体偏弱强吞${info.tier}转丹！经脉负荷暴涨，速去淬体！`, "warn");
    }
    // 极品丹纹丹毒大幅降低（×0.2）
    if (info.cat === "pill" && s.furnace.seals.includes("dan") && (eff.toxin || 0) > 0) {
      eff.toxin = +(eff.toxin * 0.25).toFixed(2);
    }
    if (info.cat === "pill" && s.status.pillToxin >= 3 && (eff.toxin || 0) > 0) {
      if (eff.hpPct) eff.hpPct *= 0.5;
      if (eff.qiPct) eff.qiPct *= 0.5;
      BMYL.State.addLog(s, "丹毒叠满3层！药效减半，速清丹毒。", "warn");
    }
    const notes = applyEffect(s, eff);
    BMYL.Audio.heal();
    return { ok: true, msg: `服用【${info.name}】：${notes.join("，") || "气息一清"}` };
  }

  // v5.0 闭关修炼倍速（按天/季/年/百年/千年，彻底告别 17,385 次点击！）
  function seclude(s, days) {
    if (s.ended) return { ok: false, msg: "此生已至终局。" };
    const step = Math.max(10, Math.round(days || 10));
    const speedPer10 = BMYL.Math.calcCultSpeed(s).value;
    const cycles = Math.max(1, step / 10);
    // 闭关效率 ≈ 单次 10 天 × 0.85（安全稳妥不白给，仍保留丹药/阵法优势！）
    const expGain = Math.round(speedPer10 * cycles * 0.85);
    const advRes = advanceDays(s, Math.min(360, step), true);
    if (step > 360) {
      const remDays = step - 360;
      const prevYear = Math.floor(s.time.totalDays / 120);
      s.time.totalDays += remDays;
      const newYear = Math.floor(s.time.totalDays / 120);
      if (newYear > prevYear) {
        s.age += (newYear - prevYear);
        s.ageExact = Math.max(s.ageExact || s.age, s.age);
      }
      if (s.sect && s.sect.unlocked) {
        s.sect.incense = (s.sect.incense || 0) + Math.round((s.sect.members || 6) * 0.4 * (remDays / 120));
      }
      if (s.age >= s.lifespan.max) {
        s.ended = true; s.endingKey = "zuohua";
        BMYL.State.recordChronicle(s, "坐化", `${s.name}闭关过度，寿至 ${s.age} 岁耗尽坐化。`);
        BMYL.State.save(s);
        return { ok: true, followup: { kind: "death" }, msg: "闭关期间大限已至，力竭坐化。" };
      }
    }
    s.exp += expGain;
    checkAutoLevelUp(s);
    const msg = `闭关 ${BMYL.Constants.fmtTime(step)} 结束！纳灵修为+${BMYL.Constants.fmtNum(expGain)}！`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg, expGain, followup: advRes.followup };
  }

  // v6.0 大境界质变同步：更新 AP 上限、寿元、飞升 1:1,000 货币折算、生成破境贺报！
  function applyMajorBreakthrough(s, oldLv, newLv, targetRealm) {
    const oldA = BMYL.Constants.getA(oldLv);
    const newA = BMYL.Constants.getA(newLv);
    const oldAp = s.apMax || BMYL.Constants.getApMax(oldLv);
    const newAp = BMYL.Constants.getApMax(newLv);
    const oldLife = s.lifespan.max;
    const oldWorld = BMYL.Constants.getWorldForLevel(oldLv);
    const newWorld = BMYL.Constants.getWorldForLevel(newLv);
    const ratio = BMYL.Constants.CURRENCY_RATIO || 1000;

    BMYL.Math.growBodyOnLevelUp(s, oldLv, newLv);
    const r = BMYL.Math.getRealm(newLv);
    s.lifespan.base = r.lifespan;
    s.lifespan.max = r.lifespan + s.lifespan.bonus;
    s.apMax = newAp;
    s.ap = newAp;

    let convNote = "";
    if (oldWorld !== newWorld) {
      if ((oldWorld === "人界" || oldWorld === "上域") && newWorld === "仙界") {
        const oldS = s.stones;
        s.stones = Math.max(10, Math.round(oldS / ratio));
        convNote = `飞升仙界！${BMYL.Constants.fmtNum(oldS)} 灵石 → ${BMYL.Constants.fmtNum(s.stones)} 仙玉（${ratio}:1）。`;
        BMYL.State.addLog(s, convNote, "epic");
      } else if (oldWorld === "仙界" && newWorld === "神界") {
        const oldS = s.stones;
        s.stones = Math.max(10, Math.round(oldS / ratio));
        convNote = `飞升神界！${BMYL.Constants.fmtNum(oldS)} 仙玉 → ${BMYL.Constants.fmtNum(s.stones)} 神晶（${ratio}:1）。`;
        BMYL.State.addLog(s, convNote, "epic");
      }
    }

    const st = BMYL.Math.calcStats(s);
    s.hp = st.hpMax; s.qi = st.qiMax; s.load = 0;
    s.chapterTrialCleared = true;
    const secModes = BMYL.Constants.getSeclusionModes(newLv);
    return {
      targetRealm,
      oldLv, newLv,
      aRatio: +(newA / Math.max(1, oldA)).toFixed(2),
      oldHp: oldA * 12, newHp: st.hpMax,
      oldAp, newAp,
      oldLife, newLife: s.lifespan.max,
      newSeclusion: secModes[secModes.length - 1].label,
      convNote
    };
  }

  function attemptTrial(s, trialKey) {
    // 严格防作弊门槛：必须达到该境圆满等级且修为满额！
    const trial = BMYL.Story.TRIALS[trialKey];
    if (!trial) return { ok: false, msg: "无此道试。" };
    const gateLv = trial.targetLv - 1;
    const expNeed = BMYL.Math.getExpNext(s.level);
    if (s.level < gateLv) return { ok: false, msg: `境界未满！须先修至 Lv${gateLv} 方可引动【${trial.name}】。` };
    if (s.level === gateLv && s.exp < expNeed) return { ok: false, msg: `修为未满！须积攒修为 ${s.exp}/${expNeed} 后方可引雷突破。` };
    // 07 号圣经：神王起须聚足够香火愿力（香火硬门槛！）
    if (trialKey === "shenwang" && (!s.sect || (s.sect.incense || 0) < 200)) {
      return { ok: false, msg: `神王香火门槛未满！须至少凝聚 200 香火愿力（当前 ${(s.sect && s.sect.incense) || 0}）。` };
    }
    // 05 号圣经：破化神必先完成「化凡悟道」凝意境！
    if (trialKey === "huashen" && (!s.spiritAttack || !s.spiritAttack.huafanDone)) {
      return { ok: false, needHuafan: true, msg: "心境未满！欲破化神，须先完成【化凡悟道】凝出意境！" };
    }
    const hasPill = (s.items[trial.pill] || 0) > 0;
    const rate = s.mode === "canon" ? 100 : Math.min(99, 55 + (hasPill ? 30 : 0) + s.companions.length * 4);
    const roll = Math.floor(Math.random() * 100) + 1;
    if (hasPill) s.items[trial.pill] -= 1;

    if (roll <= rate) {
      const oldLv = s.level;
      s.level = Math.max(s.level + 1, trial.targetLv);
      s.exp = Math.max(0, s.exp - BMYL.Math.getExpNext(oldLv));
      const leapInfo = applyMajorBreakthrough(s, oldLv, s.level, trial.targetRealm);
      BMYL.Audio.breakthrough();
      BMYL.State.addLog(s, `道试【${trial.name}】通过！突破【${trial.targetRealm}】(Lv${s.level})，战力暴涨 ×${leapInfo.aRatio}，精力 ${leapInfo.oldAp}→${leapInfo.newAp}，寿元 ${leapInfo.oldLife}→${leapInfo.newLife} 岁！`, "epic");
      BMYL.State.recordChronicle(s, "突破", `通过道试「${trial.name}」，晋入${trial.targetRealm}（战力×${leapInfo.aRatio}，精力${leapInfo.newAp}，寿元${s.lifespan.max}岁）。`);
      BMYL.State.save(s);
      return { ok: true, passed: true, leapInfo, msg: `通过道试「${trial.name}」，晋入【${trial.targetRealm}】！（战力×${leapInfo.aRatio} · 精力+${leapInfo.newAp - leapInfo.oldAp}）` };
    }
    // 渡劫失败保命分支：兵解躲过黑白无常转【散仙】！（07 号圣经）
    if (trialKey === "dujie" && s.mode === "sandbox") {
      s.isLooseImmortal = true;
      BMYL.State.addLog(s, "渡劫受挫但以八卦炉护魂兵解，躲过黑白无常勾魂，转修【散仙】！", "warn");
    }
    const st = BMYL.Math.calcStats(s);
    s.hp = Math.max(1, Math.round(st.hpMax * 0.45));
    s.load = Math.round(st.safeLoad * 0.7);
    s.exp = Math.round(s.exp * 0.85);
    BMYL.Audio.fail();
    return { ok: true, passed: false, msg: `气机微乱，道试受挫（成功率 ${rate}%），休整后再战！` };
  }

  function advanceChapter(s) {
    const chObj = BMYL.Story.CHAPTERS.find(c => c.ch === s.chapter);
    if (!chObj) return { ok: false, msg: "已达终章。" };
    if (chObj.minActions && s.chapterActions < chObj.minActions && !s.chapterBossCleared) {
      return { ok: false, msg: `本章历练未满（还需行动 ${chObj.minActions - s.chapterActions} 次）` };
    }
    if (chObj.boss && !s.chapterBossCleared) {
      return { ok: false, msg: "须先击败本章强敌！" };
    }
    const trDef = chObj.trialKey ? BMYL.Story.TRIALS[chObj.trialKey] : null;
    if (chObj.trialKey && !s.chapterTrialCleared && !(trDef && s.level >= trDef.targetLv)) {
      return { ok: false, msg: "须先通过本章突破道试！" };
    }
    const r = chObj.rewards || {};
    applyEffect(s, { exp: r.exp || 0, stones: r.stones || 0, ess: r.ess || 0, items: r.items });

    if (r.unlocks) r.unlocks.forEach(u => BMYL.State.unlock(s, u));
    if (r.seal && !s.furnace.seals.includes(r.seal)) s.furnace.seals.push(r.seal);
    if (r.extraSeals) r.extraSeals.forEach(k => { if (!s.furnace.seals.includes(k)) s.furnace.seals.push(k); });
    if (r.companions) r.companions.forEach(id => { if (!s.companions.includes(id)) s.companions.push(id); });
    if (r.pets) r.pets.forEach(id => { if (!s.pets.includes(id)) s.pets.push(id); });
    if (r.flames) r.flames.forEach(id => { if (!s.flames.includes(id)) s.flames.push(id); });
    if (r.spirits) r.spirits.forEach(id => { if (!s.spirits.includes(id)) s.spirits.push(id); });
    if (r.pages) r.pages.forEach(p => { if (!s.furnace.pages.includes(p)) s.furnace.pages.push(p); });
    if (r.tech && !s.techs.includes(r.tech)) {
      s.techs.push(r.tech);
      s.ownedTechs = s.ownedTechs || ["XG-01"];
      if (!s.ownedTechs.includes(r.tech)) s.ownedTechs.push(r.tech);
      const t = BMYL.Catalog.TECHNIQUES.find(x => x.id === r.tech);
      if (t) { s.techName = t.name; s.techConv = t.conv; if (r.tech === "XG-73") s.root.harmonized = true; }
    }
    if (chObj.ch === 1) {
      s.ownedTechs = s.ownedTechs || ["XG-01"];
      if (!s.ownedTechs.includes("XG-02")) s.ownedTechs.push("XG-02");
      BMYL.State.addLog(s, "桑禾与老君点拨，习得一品·下品【吐纳十二式】！", "epic");
    }
    if (r.clue && !s.clues.includes(r.clue)) s.clues.push(r.clue);
    if (r.wallSet !== undefined) s.furnace.wall = r.wallSet;
    if (r.wallFull) s.furnace.wall = s.furnace.wallMax;
    if (r.furnaceTier) {
      s.furnace.tierKey = r.furnaceTier;
      const ft = BMYL.Constants.FURNACE_TIERS.find(t => t.key === r.furnaceTier);
      if (ft) { s.furnace.wallMax = ft.maxWall; s.furnace.wall = ft.maxWall; }
    }
    if (chObj.ch === 1 && s.laojun) {
      s.laojun.awake = true;
      s.laojun.soul = 100;
      s.laojun.sleeping = false;
      s.laojun.loreStage = Math.max(s.laojun.loreStage || 0, 1);
      if (s.pact && !s.pact.resolved) { s.pact.active = true; s.pact.name = "百日交丹之约"; s.pact.daysLeft = 100; }
      s.spiritAttack.extremeUnlocked = true;
      BMYL.State.addLog(s, "太上老君残魂苏醒（魂力 100/100）！已揭示一阶秘辛，周衍立下【百日交丹之约】！", "epic");
    }
    if (chObj.ch === 5 && s.laojun) {
      s.laojun.soul = 0;
      s.laojun.sleeping = true;
      BMYL.State.addLog(s, "老君燃魂撑起八卦护罩挡下闻人镜杀招，虚弱陷入沉睡！", "warn");
    }
    if (chObj.ch === 7 && s.laojun) {
      s.laojun.soul = 85;
      s.laojun.sleeping = false;
      BMYL.State.addLog(s, "温魂丹生效，太上老君残魂重醒！", "epic");
    }
    if (chObj.ch === 29 && s.laojun) {
      s.laojun.awake = true; s.laojun.sleeping = false; s.laojun.soul = 100;
      s.laojun.bodyParts = { root: true, bone: true, pill: true };
      BMYL.State.addLog(s, "亲手以九千年蟠桃+圣血+九转金丹为【太上老君重塑仙尊躯体】！", "epic");
    }
    if (chObj.ch === 39) {
      s.title = "诸天至高 · 创世神";
      BMYL.State.addLog(s, "补全《太清天道炉谱》第一页、归还归元源气！登临【创世神】！", "epic");
    }
    if (chObj.ch === 6) {
      s.estate.unlocked = true;
      ["array", "farm", "alchemy", "kitchen", "ledger"].forEach(k => {
        s.estate.facilities[k] = Math.max(1, s.estate.facilities[k] || 0);
      });
    }
    if (r.sectUnlock) {
      s.sect.unlocked = true; s.sect.tierKey = r.sectUnlock;
      const stInfo = BMYL.Constants.SECT_TIERS.find(t => t.key === r.sectUnlock);
      if (stInfo) { s.sect.members = stInfo.members; s.sect.wallDur = stInfo.wall; }
    }

    if (s.chapter === 1 && s.mode === "canon") {
      // 保留老玩家自然节奏（第1章解锁不卡死）
    }
    // 阶段1：彻底移除 advanceChapter 免费跳级（不再 s.level = chObj.lvRange[1]）！
    // 若通过章节获得修为后自然升级，正常走 checkAutoLevelUp(s)
    checkAutoLevelUp(s);
    const rm = BMYL.Math.getRealm(s.level);
    s.lifespan.base = rm.lifespan;
    s.lifespan.max = rm.lifespan + s.lifespan.bonus;
    const newSt = BMYL.Math.calcStats(s);
    s.hp = newSt.hpMax; s.qi = newSt.qiMax;

    BMYL.State.recordChronicle(s, `第${chObj.ch}章`, `【${chObj.title}】${chObj.summary}`);
    BMYL.State.addLog(s, `完成第${chObj.ch}章【${chObj.title}】！解锁：${chObj.unlockText}`, "epic");

    const playScene = (chObj.scene && !s.seenScenes.includes(chObj.scene)) ? chObj.scene : null;

    if (s.chapter < BMYL.Story.CHAPTERS.length) {
      // 模拟跨章历练与赶路岁月（避免“70天成神帝”的违和感！）
      const leapDays = chObj.ch <= 5 ? 20 : chObj.ch <= 10 ? 120 : chObj.ch <= 20 ? 360 : chObj.ch <= 30 ? 1200 : 2400;
      const prevYear = Math.floor(s.time.totalDays / 120);
      s.time.totalDays += leapDays;
      const newYear = Math.floor(s.time.totalDays / 120);
      if (newYear > prevYear) {
        s.age += (newYear - prevYear);
        s.ageExact = Math.max(s.ageExact || s.age, s.age);
      }
      s.time.seasonIdx = Math.floor((s.time.totalDays % 120) / 30) % 4;
      if (s.sect && s.sect.unlocked) {
        s.sect.incense = (s.sect.incense || 0) + Math.round((s.sect.members || 6) * 0.25);
      }

      s.chapter += 1;
      s.chapterBossCleared = false;
      s.chapterTrialCleared = false;
      s.chapterActions = 0;
      const nextCh = BMYL.Story.CHAPTERS.find(c => c.ch === s.chapter);
      if (nextCh) s.location = nextCh.loc;
    }
    BMYL.Audio.seal();
    BMYL.State.save(s);
    return { ok: true, chObj, playScene };
  }

  // ========= v4.0 多流派 / 可见支线任务 / 灵宠三阶进化 / 真·多波天劫与身死道消 =========

  function setPlaystyle(s, key) {
    const ps = (BMYL.Playstyles || []).find(p => p.key === key);
    if (!ps) return { ok: false, msg: "未知流派。" };
    s.playstyle = key;
    BMYL.State.addLog(s, `切换主修流派：【${ps.name}】（${ps.bonus}）`, "good");
    BMYL.State.save(s);
    return { ok: true, msg: `已切至【${ps.name}】！` };
  }

  function getSideQuestProgress(s, sq) {
    const claimed = (s.claimedSideQuests || []).includes(sq.id);
    if (claimed) return { cur: 1, max: 1, ready: false, claimed: true, label: "已领奖" };
    let cur = 0, max = sq.target || sq.qty || 1;
    switch (sq.kind) {
      case "turnin":
      case "itemOwn":
        cur = s.items[sq.itemId] || 0; max = sq.qty || 1; break;
      case "actionCount":
        cur = s.actionCount || 0; max = sq.target || 1; break;
      case "recipes":
        cur = (s.unlockedRecipes || []).length; max = sq.target || 5; break;
      case "alchemist":
        cur = s.alchemistRank || 0; max = sq.target || 1; break;
      case "valley":
        cur = Object.values(s.valleyRuns || {}).reduce((a, b) => a + b, 0); max = sq.target || 1; break;
      case "pagoda":
        cur = s.pagodaBest || 0; max = sq.target || 1; break;
      case "arena":
        cur = (s.arenaBeaten || []).length; max = sq.target || 1; break;
      case "fusedFlames":
        cur = (s.fusedFlames || []).length; max = sq.target || 2; break;
      case "incense":
        cur = (s.sect && s.sect.incense) || 0; max = sq.target || 50; break;
      case "compMax":
        cur = Object.values(s.compStage || {}).filter(v => v >= 4).length; max = sq.target || 1; break;
      default:
        cur = 0; max = 1;
    }
    const ready = cur >= max && s.level >= (sq.lvReq || 1);
    const label = s.level < (sq.lvReq || 1) ? `需Lv${sq.lvReq}` : `${Math.min(cur, max)}/${max}`;
    return { cur, max, ready, claimed: false, label };
  }

  function claimSideQuest(s, sqId) {
    const sq = (BMYL.Quests && BMYL.Quests.SIDE_QUESTS || []).find(x => x.id === sqId);
    if (!sq) return { ok: false, msg: "无此支线任务。" };
    const prog = getSideQuestProgress(s, sq);
    if (prog.claimed) return { ok: false, msg: "该任务已领取奖励。" };
    if (!prog.ready) return { ok: false, msg: `条件未满（${prog.label}）` };
    if (sq.kind === "turnin") s.items[sq.itemId] -= (sq.qty || 1);
    s.claimedSideQuests = s.claimedSideQuests || [];
    s.claimedSideQuests.push(sqId);
    const curName = BMYL.Constants.getCurrencyName(s.level);
    s.stones += sq.rewardStones || 0;
    s.exp += sq.rewardExp || 0;
    if (s.sect) s.sect.incense = (s.sect.incense || 0) + (sq.rewardIncense || 0);
    checkAutoLevelUp(s);
    BMYL.Audio.seal();
    const msg = `完成支线【${sq.title}】！得${curName}+${sq.rewardStones}、修为+${sq.rewardExp}、香火+${sq.rewardIncense || 0}！`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.recordChronicle(s, "支线", msg);
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  function evolvePet(s, petId) {
    const chain = (BMYL.Compendium && BMYL.Compendium.petEvoChains || []).find(c => c.id === petId);
    if (!chain) return { ok: false, msg: "无此灵宠进化链。" };
    if (!(s.pets || []).includes(petId)) return { ok: false, msg: "尚未收服此灵宠。" };
    s.petEvoStage = s.petEvoStage || {};
    const cur = s.petEvoStage[petId] || 0; // 0=灵宠 1=仙兽 2=仙宠终态
    if (cur >= 2) return { ok: false, msg: `【${chain.final}】已达终态！` };
    const lvNeed = cur === 0 ? 15 : 91;
    const essNeed = cur === 0 ? 12 : 40;
    const stNeed = cur === 0 ? 35 : 150;
    if (s.level < lvNeed) return { ok: false, msg: `需主角达 Lv${lvNeed} 方可进化！` };
    if (s.ess < essNeed || s.stones < stNeed) return { ok: false, msg: `需道源×${essNeed} + 货币×${stNeed}！` };
    s.ess -= essNeed; s.stones -= stNeed;
    s.petEvoStage[petId] = cur + 1;
    const newName = cur === 0 ? chain.mid : chain.final;
    BMYL.Audio.breakthrough();
    const msg = `灵宠蜕变！晋升为【${newName}】（${chain.perk}）！`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg, stage: cur + 1, name: newName };
  }

  // 真·多波天劫 / 雷劫 / 天道惩罚配置（低阶轻警示，高阶致命可身死道消！）
  function getTribulationProfile(s, trialKey) {
    const trial = BMYL.Story.TRIALS[trialKey];
    if (!trial) return null;
    const tlv = trial.targetLv;
    let waves = 1, tierName = "清风小雷劫", basePct = 0.14, fatal = false;
    if (tlv >= 235)      { waves = 9; tierName = "混沌灭世神雷 · 创世清算"; basePct = 0.34; fatal = true; }
    else if (tlv >= 163) { waves = 7; tierName = "九霄神罚雷劫"; basePct = 0.30; fatal = true; }
    else if (tlv >= 136) { waves = 7; tierName = "大罗界压仙劫"; basePct = 0.28; fatal = true; }
    else if (tlv >= 82)  { waves = 6; tierName = "九重仙元天劫"; basePct = 0.25; fatal = true; }
    else if (tlv >= 73)  { waves = 9; tierName = "九九紫霄渡劫雷"; basePct = 0.26; fatal = true; }
    else if (tlv >= 46)  { waves = 5; tierName = "上域紫霄雷劫"; basePct = 0.22; fatal = true; }
    else if (tlv >= 37)  { waves = 4; tierName = "化神问心天罚"; basePct = 0.20; fatal = true; }
    else if (tlv >= 28)  { waves = 3; tierName = "照胆心魔雷劫"; basePct = 0.18; fatal = false; }
    else if (tlv >= 19)  { waves = 3; tierName = "三九丹霞雷劫"; basePct = 0.16; fatal = false; }
    const debt = (s.karma && s.karma.debt) || 0;
    const karmaPenalty = Math.min(0.6, debt * 0.015);
    const arrayResist = Math.min(0.35, ((s.activeFormations || []).length) * 0.07);
    const styleResist = s.playstyle === "array" ? 0.12 : s.playstyle === "body" ? 0.08 : 0;
    return { trialKey, trial, waves, tierName, basePct, karmaPenalty, arrayResist, styleResist, fatal };
  }

  function startTribulation(s, trialKey) {
    const prof = getTribulationProfile(s, trialKey);
    if (!prof) return { ok: false, msg: "无此道试。" };
    // 严格防跳过等级门槛：必须达到该境圆满且修为攒满，严禁低阶直闯高境天劫！
    const gateLv = prof.trial.targetLv - 1;
    const expNeed = BMYL.Math.getExpNext(s.level);
    if (s.level < gateLv) {
      return { ok: false, msg: `境界未满！须先修至 Lv${gateLv} 方可引动【${prof.trial.name}】渡劫。` };
    }
    if (s.level === gateLv && s.exp < expNeed) {
      return { ok: false, msg: `修为未满！须攒满修为（${s.exp}/${expNeed}）后方可引雷突破！` };
    }
    if (trialKey === "shenwang" && (!s.sect || (s.sect.incense || 0) < 200)) {
      return { ok: false, msg: `神王香火门槛未满！须至少凝聚 200 香火愿力（当前 ${(s.sect && s.sect.incense) || 0}）。` };
    }
    if (trialKey === "huashen" && (!s.spiritAttack || !s.spiritAttack.huafanDone)) {
      return { ok: false, needHuafan: true, msg: "心境未满！欲破化神，须先完成【化凡悟道】凝出意境！" };
    }
    const st = BMYL.Math.calcStats(s);
    if (s.hp < Math.round(st.hpMax * 0.35)) s.hp = Math.round(st.hpMax * 0.35);
    const tb = {
      trialKey,
      name: prof.trial.name,
      targetRealm: prof.trial.targetRealm,
      targetLv: prof.trial.targetLv,
      tierName: prof.tierName,
      wave: 1,
      maxWaves: prof.waves,
      basePct: prof.basePct,
      karmaPenalty: prof.karmaPenalty,
      arrayResist: prof.arrayResist + prof.styleResist,
      fatal: prof.fatal,
      logs: [`苍穹乌云聚拢！${prof.tierName}（共 ${prof.waves} 道天雷）降临！${prof.karmaPenalty > 0 ? `业力加重天罚 +${Math.round(prof.karmaPenalty * 100)}%！` : ""}`],
      done: false,
      passed: false,
      died: false,
      looseImmortal: false
    };
    s.tribulation = tb;
    BMYL.State.save(s);
    return { ok: true, tribulation: tb };
  }

  function stepTribulation(s, choice) {
    const tb = s.tribulation;
    if (!tb || tb.done) return { ok: false, msg: "当前无进行中的天劫。" };
    const st = BMYL.Math.calcStats(s);
    const waveMul = 0.72 + (tb.wave / tb.maxWaves) * 0.65;
    let rawDmg = Math.max(12, Math.round(st.hpMax * tb.basePct * waveMul * (1 + tb.karmaPenalty) * (1 - tb.arrayResist)));
    if (s.items["ART-DFZ"] > 0) rawDmg = Math.round(rawDmg * 0.8); // 定风珠减伤

    let mit = 1.0, note = "";
    if (choice === "sancai" && tb.trialKey === "dujie") {
      tb.done = true; tb.passed = false; tb.looseImmortal = true;
      s.isLooseImmortal = true;
      s.hp = Math.max(1, Math.round(st.hpMax * 0.3));
      s.exp = Math.round(s.exp * 0.7);
      s.tribulation = null;
      const msg = "渡劫危急关头，你祭八卦炉护魂兵解，避开黑白无常勾魂锁链，转修【散仙】保得一命！";
      BMYL.State.addLog(s, msg, "warn");
      BMYL.State.recordChronicle(s, "散仙", msg);
      BMYL.State.save(s);
      return { ok: true, done: true, passed: false, looseImmortal: true, msg };
    } else if (choice === "furnace") {
      if ((s.furnace.wall || 0) >= 8) {
        s.furnace.wall -= 8; mit = 0.38;
        note = "祭太清八卦炉吞雷护主（炉壁-8），";
      } else {
        mit = 0.9; note = "炉壁濒裂勉强挡了一瞬，";
      }
    } else if (choice === "talisman") {
      const talId = Object.keys(s.items).find(id => s.items[id] > 0 && BMYL.Catalog.items[id] && BMYL.Catalog.items[id].cat === "talisman");
      if (talId) {
        s.items[talId] -= 1; mit = 0.25;
        note = `燃【${BMYL.Catalog.items[talId].name}】引雷偏折，`;
      } else {
        mit = 1.0; note = "储物袋无符可燃！硬吃此雷，";
      }
    } else if (choice === "pill") {
      const pId = Object.keys(s.items).find(id => s.items[id] > 0 && BMYL.Catalog.items[id] && BMYL.Catalog.items[id].cat === "pill");
      if (pId) {
        s.items[pId] -= 1; mit = 0.52;
        s.hp = Math.min(st.hpMax, s.hp + Math.round(st.hpMax * 0.2));
        s.status.heartDemon = Math.max(0, s.status.heartDemon - 12);
        note = `服【${BMYL.Catalog.items[pId].name}】稳心护元（回血20%），`;
      } else {
        mit = 1.0; note = "无丹可服！";
      }
    } else if (choice === "tank") {
      mit = 1.0;
      const bGain = Math.max(3, Math.round(BMYL.Math.getStdBody(s.level) * 0.05));
      s.body.筋骨 += bGain;
      s.insightBonus = Math.min(20, (s.insightBonus || 0) + 1);
      note = `咬牙肉身淬雷（筋骨+${BMYL.Constants.fmtNum(bGain)} · 悟性+1）！`;
    }

    const dmg = Math.max(5, Math.round(rawDmg * mit));
    s.hp = Math.max(0, s.hp - dmg);
    tb.logs.push(`第 ${tb.wave}/${tb.maxWaves} 道天雷：${note}受雷伤 -${dmg}（剩余气血 ${s.hp}/${st.hpMax}）。`);
    BMYL.Audio.hit(true);

    if (s.hp <= 0) {
      tb.done = true; tb.passed = false;
      if (tb.fatal) {
        tb.died = true;
        s.diedCause = `渡【${tb.tierName} · ${tb.name}】第 ${tb.wave} 道天雷失败，肉身崩解、身死道消！`;
        s.hp = 0;
        BMYL.State.addLog(s, s.diedCause, "warn");
        BMYL.State.recordChronicle(s, "坐化", s.diedCause);
        s.tribulation = null;
        BMYL.Audio.fail();
        BMYL.State.save(s);
        return { ok: true, done: true, passed: false, died: true, msg: s.diedCause };
      } else {
        s.hp = Math.max(1, Math.round(st.hpMax * 0.25));
        s.exp = Math.round(s.exp * 0.8);
        s.status.injury = "雷震轻伤";
        s.status.injuryDays = 20;
        s.tribulation = null;
        const msg = `低阶雷劫受挫（经脉微震、修为-20%），幸未伤及本源，养伤后再冲！`;
        BMYL.State.addLog(s, msg, "warn");
        BMYL.Audio.fail();
        BMYL.State.save(s);
        return { ok: true, done: true, passed: false, died: false, msg };
      }
    }

    if (tb.wave >= tb.maxWaves) {
      const oldLv = s.level;
      const trial = BMYL.Story.TRIALS[tb.trialKey];
      if (trial && (s.items[trial.pill] || 0) > 0) s.items[trial.pill] -= 1;
      s.level = Math.max(s.level + 1, tb.targetLv);
      s.exp = Math.max(0, s.exp - BMYL.Math.getExpNext(oldLv));
      const leapInfo = applyMajorBreakthrough(s, oldLv, s.level, tb.targetRealm);
      const curChObj = BMYL.Story.CHAPTERS.find(c => c.ch === s.chapter);
      if (curChObj && curChObj.trialKey) {
        const curTr = BMYL.Story.TRIALS[curChObj.trialKey];
        if (curChObj.trialKey === tb.trialKey || (curTr && s.level >= curTr.targetLv)) {
          s.chapterTrialCleared = true;
        }
      }
      s.karma.merit = (s.karma.merit || 0) + (tb.maxWaves >= 6 ? 15 : 5);
      tb.done = true; tb.passed = true;
      const msg = `挺过全部 ${tb.maxWaves} 道【${tb.tierName}】！晋入【${tb.targetRealm}】(Lv${s.level})！战力 ×${leapInfo.aRatio}、精力 ${leapInfo.oldAp}→${leapInfo.newAp}、寿元升至 ${BMYL.Constants.fmtNum(s.lifespan.max)} 岁！`;
      BMYL.State.addLog(s, msg, "epic");
      BMYL.State.recordChronicle(s, "渡劫", msg);
      s.tribulation = null;
      BMYL.Audio.breakthrough();
      BMYL.State.save(s);
      return { ok: true, done: true, passed: true, leapInfo, msg };
    }

    tb.wave += 1;
    BMYL.State.save(s);
    return { ok: true, done: false, tribulation: tb };
  }

  // ========= P0/P2/P3：心法法宝装配 / 灵食烹饪 / 44人NPC真实交互 / 宗门外交 =========

  function equipTech(s, techId) {
    const t = ((BMYL.Compendium && BMYL.Compendium.coreTechniques19) || []).find(x => x.id === techId);
    if (!t) return { ok: false, msg: "无此心法/术法。" };
    if (!(s.ownedTechs || ["XG-01"]).includes(techId)) {
      return { ok: false, msg: `尚未获得【${t.name}】！请通过坊市购买、打怪掉落或主线任务获取。` };
    }
    const maxRank = BMYL.Constants.getMaxTierForLevel(s.level);
    const reqRank = Math.min(9, t.rank || 1);
    if (reqRank > maxRank) {
      return { ok: false, msg: `境界未至！当前最高可主修 ${maxRank} 品功法，【${t.name}】为 ${t.rankLabel || reqRank + "品"}，强修恐经脉反噬，已暂藏于书阁！` };
    }
    s.equippedTech = techId;
    s.techName = t.name;
    BMYL.Audio.seal();
    const msg = `改换主修${t.kind || "心法"}为 ${t.rankLabel || ""}·${t.quality || ""}【${t.name}】！`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  function equipTreasure(s, trId) {
    const fg = BMYL.Constants.FORGE_RECIPES.find(r => r.id === trId);
    const cp = ((BMYL.Compendium && BMYL.Compendium.coreTreasures12) || []).find(t => t.id === trId);
    if (!fg && !cp) return { ok: false, msg: "未知法宝。" };
    const owned = (s.forgedItems || []).includes(trId) || (s.ownedTreasures || []).includes(trId);
    if (!owned) return { ok: false, msg: "尚未获得此法宝！请通过炉铸炼器、坊市购买或打怪掉落获取。" };
    const maxRank = BMYL.Constants.getMaxTierForLevel(s.level);
    const reqRank = fg ? BMYL.Constants.getForgeRank(fg.tier) : (cp.rank || 1);
    if (reqRank > maxRank) {
      return { ok: false, msg: `境界未至！当前最高可催动 ${maxRank} 品法宝/法宝，【${(fg || cp).name}】为 ${fg ? fg.tier : cp.rankLabel}（${reqRank}品），请破境后再穿戴！` };
    }
    s.equippedTreasures = s.equippedTreasures || [];
    if (s.equippedTreasures.includes(trId)) return { ok: false, msg: "已穿戴此法宝。" };
    if (s.equippedTreasures.length >= 4) return { ok: false, msg: "法宝槽位已满（4/4），请先卸下一件。" };
    s.equippedTreasures.push(trId);
    BMYL.Audio.shield();
    BMYL.State.save(s);
    return { ok: true, msg: `穿戴法宝成功（${s.equippedTreasures.length}/4）！` };
  }

  function buyTech(s, techId) {
    const t = ((BMYL.Compendium && BMYL.Compendium.coreTechniques19) || []).find(x => x.id === techId);
    if (!t || !t.price) return { ok: false, msg: "此谱外秘卷非坊市所售！" };
    const maxRank = BMYL.Constants.getMaxTierForLevel(s.level);
    if ((t.rank || 1) > maxRank) return { ok: false, msg: `境界不足！坊市当前仅开放至 ${maxRank} 品功法。` };
    s.ownedTechs = s.ownedTechs || ["XG-01"];
    if (s.ownedTechs.includes(techId)) return { ok: false, msg: "已拥有此功法！" };
    if (s.stones < t.price) return { ok: false, msg: `${BMYL.Constants.getCurrencyName(s.level)}不足（需 ${t.price}）。` };
    s.stones -= t.price;
    s.ownedTechs.push(techId);
    BMYL.Audio.seal();
    const msg = `购得 ${t.rankLabel}·${t.quality}【${t.name}】！可赴「心法法宝」装配。`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  function buyTreasure(s, trId) {
    const t = ((BMYL.Compendium && BMYL.Compendium.coreTreasures12) || []).find(x => x.id === trId);
    if (!t || !t.price) return { ok: false, msg: "无此法宝出售。" };
    const maxRank = BMYL.Constants.getMaxTierForLevel(s.level);
    if ((t.rank || 1) > maxRank) return { ok: false, msg: `境界不足！坊市当前仅开放至 ${maxRank} 品法宝。` };
    s.ownedTreasures = s.ownedTreasures || [];
    if (s.ownedTreasures.includes(trId)) return { ok: false, msg: "已拥有此法宝！" };
    if (s.stones < t.price) return { ok: false, msg: `${BMYL.Constants.getCurrencyName(s.level)}不足（需 ${t.price}）。` };
    s.stones -= t.price;
    s.ownedTreasures.push(trId);
    BMYL.Audio.seal();
    const msg = `购得 ${t.rankLabel}·${t.quality}【${t.name}】！可赴「心法法宝」穿戴。`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  function unequipTreasure(s, trId) {
    s.equippedTreasures = (s.equippedTreasures || []).filter(x => x !== trId);
    BMYL.State.save(s);
    return { ok: true, msg: "已卸下法宝。" };
  }

  function cookFood(s, foodId) {
    const foods = (BMYL.Compendium && BMYL.Compendium.coreFoods) || [];
    const f = foods.find(x => x.id === foodId);
    if (!f) return { ok: false, msg: "无此灵食方。" };
    const mats = f.materials || [];
    for (const [mid, qty] of mats) {
      if ((s.items[mid] || 0) < qty) {
        const info = BMYL.Catalog.items[mid];
        return { ok: false, msg: `缺材：${info ? info.name : mid}×${qty}` };
      }
    }
    for (const [mid, qty] of mats) s.items[mid] -= qty;
    const out = f.output || 1;
    // 若未录入 Catalog.items 则即时补齐可用效果
    if (!BMYL.Catalog.items[f.id]) {
      BMYL.Catalog.items[f.id] = { id: f.id, name: f.name, cat: "food", tier: 1, eq: 2, price: 6, elem: "土", effect: { qiPct: 0.25, hpPct: 0.2, mood: 10, expBuff: 0.1 }, desc: f.desc };
    }
    s.items[f.id] = (s.items[f.id] || 0) + out;
    BMYL.Audio.alchemy();
    const msg = `烹成灵食【${f.name}】×${out}！`;
    BMYL.State.addLog(s, msg, "good");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  // 严格界域隔离：仅允许结识/交互已踏入界域且已达章节或等级的 NPC，严禁筑基期对话神帝！
  function isNpcAccessible(s, npc) {
    if (!s || !npc) return false;
    if (npc.id === "shen") return true;
    if (npc.reqLaojun && s.laojun && s.laojun.awake) return true;
    if ((s.companions || []).includes(npc.id)) return true;
    const pOrder = BMYL.Constants.getWorldOrder(BMYL.Constants.getWorldForLevel(s.level));
    const nOrder = BMYL.Constants.getWorldOrder(npc.world || "人界");
    if (nOrder > pOrder) return false;
    if (s.mode === "canon") {
      if (npc.minCh && s.chapter < npc.minCh) return false;
    } else {
      if (npc.minLv && s.level < npc.minLv) return false;
    }
    return true;
  }

  function isNpcSocialAllowed(s, npc) {
    if (!isNpcAccessible(s, npc)) return false;
    if (npc.allowSocial === false) {
      if (npc.flipCh && s.mode === "canon" && s.chapter >= npc.flipCh) return true;
      return false;
    }
    return true;
  }

  function getAccessibleNpcs(s) {
    return (BMYL.NPCs || []).filter(n => isNpcAccessible(s, n));
  }

  function isFactionAccessible(s, factionKey) {
    const f = s && s.diplomacy && s.diplomacy[factionKey];
    if (!f) return false;
    const pOrder = BMYL.Constants.getWorldOrder(BMYL.Constants.getWorldForLevel(s.level));
    const fOrder = BMYL.Constants.getWorldOrder(f.world || "人界");
    if (fOrder > pOrder) return false;
    if (s.mode === "canon") return s.chapter >= (f.minCh || 1);
    return s.level >= (f.minLv || 1);
  }

  function upgradeFacility(s, facKey) {
    const f = BMYL.Constants.FACILITIES.find(x => x.key === facKey);
    if (!f) return { ok: false, msg: "未知建筑。" };
    if (!s.estate.unlocked && s.chapter < f.unlockCh) {
      return { ok: false, msg: `洞府设施【${f.name}】尚未解锁（第 ${f.unlockCh} 章开启）。` };
    }
    const lv = s.estate.facilities[facKey] || 0;
    if (lv >= f.maxLv) return { ok: false, msg: `【${f.name}】已达满级！` };
    const cost = f.costBase * (lv + 1);
    const curName = BMYL.Constants.getCurrencyName(s.level);
    if (s.stones < cost) return { ok: false, msg: `${curName}不足（需 ${cost}）。` };
    s.stones -= cost;
    s.estate.facilities[facKey] = lv + 1;
    BMYL.Audio.seal();
    const msg = `升级【${f.name}】至 Lv${lv + 1}（-${cost}${curName}）！`;
    BMYL.State.addLog(s, msg, "good");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  function ensureNpc(s, npcId) {
    s.npcState = s.npcState || {};
    if (!s.npcState[npcId]) s.npcState[npcId] = { affinity: 10, enmity: 0, visits: 0, gifts: 0, sparred: 0, commDone: 0, visitCd: 0, giftCd: 0, sparCd: 0, commCd: 0 };
    return s.npcState[npcId];
  }

  function checkNpcGate(s, npcId) {
    const npc = (BMYL.NPCs || []).find(n => n.id === npcId);
    if (!npc) return { ok: false, msg: "无此人物。" };
    if (!isNpcAccessible(s, npc)) {
      return { ok: false, msg: `尚未踏入【${npc.world || "该界域"}】或未结识【${npc.name.replace(/\{name\}/g, s.name)}】（需 Ch${npc.minCh || 1} / Lv${npc.minLv || 1}）！` };
    }
    if (!isNpcSocialAllowed(s, npc)) {
      return { ok: false, msg: `【${npc.name.replace(/\{name\}/g, s.name)}】当前立场敌对或暂未冰释，不可私下交往！` };
    }
    return { ok: true, npc };
  }

  function visitNpc(s, npcId) {
    const gate = checkNpcGate(s, npcId);
    if (!gate.ok) return gate;
    const npc = gate.npc;
    const ns = ensureNpc(s, npcId);
    if (s.time.totalDays < (ns.visitCd || 0)) {
      return { ok: false, msg: `对方正在闭关歇息，请 ${ns.visitCd - s.time.totalDays} 天后再来拜访。` };
    }
    ns.visits += 1;
    ns.visitCd = s.time.totalDays + 30;
    ns.affinity = Math.min(100, ns.affinity + 6);
    s.status.heartDemon = Math.max(0, s.status.heartDemon - 3);
    const msg = `拜访【${npc.name.replace(/\{name\}/g, s.name)}】：好感+6（当前 ${ns.affinity}），心境微宁（心魔-3，30天后可再访）。`;
    BMYL.State.addLog(s, msg, "good");
    BMYL.State.save(s);
    return { ok: true, msg, npcState: ns };
  }

  function giftNpc(s, npcId) {
    const gate = checkNpcGate(s, npcId);
    if (!gate.ok) return gate;
    const npc = gate.npc;
    const ns = ensureNpc(s, npcId);
    if (s.time.totalDays < (ns.giftCd || 0)) {
      return { ok: false, msg: `近期已赠过厚礼，${ns.giftCd - s.time.totalDays} 天后再赠。` };
    }
    const cost = Math.max(6, Math.round(6 + s.level * 0.4));
    const curName = BMYL.Constants.getCurrencyName(s.level);
    if (s.stones < cost) return { ok: false, msg: `${curName}不足（赠礼需 ${cost}）。` };
    s.stones -= cost;
    ns.gifts += 1;
    ns.giftCd = s.time.totalDays + 10;
    ns.affinity = Math.min(100, ns.affinity + 18);
    ns.enmity = Math.max(0, ns.enmity - 10);
    s.karma.merit = (s.karma.merit || 0) + 2;
    const msg = `向【${npc.name.replace(/\{name\}/g, s.name)}】赠礼（-${cost} ${curName}）：好感+18（当前 ${ns.affinity}），恩怨-10！`;
    BMYL.State.addLog(s, msg, "good");
    BMYL.State.save(s);
    return { ok: true, msg, npcState: ns };
  }

  function sparNpc(s, npcId) {
    const gate = checkNpcGate(s, npcId);
    if (!gate.ok) return gate;
    const npc = gate.npc;
    const ns = ensureNpc(s, npcId);
    if (s.time.totalDays < (ns.sparCd || 0)) {
      return { ok: false, msg: `刚与对方切磋完毕，须调息 ${ns.sparCd - s.time.totalDays} 天后再约战。` };
    }
    ns.sparred += 1;
    ns.sparCd = s.time.totalDays + 30;
    const st = BMYL.Math.calcStats(s);
    const power = st.li + st.yu + st.shi;
    const targetLv = Math.max(1, npc.minLv || s.level);
    const npcPower = BMYL.Constants.getA(targetLv) * 2.2;
    const win = power >= npcPower * 0.9 || (power >= npcPower * 0.65 && Math.random() < 0.45);
    if (win) {
      const gStat = Math.max(2, Math.round(BMYL.Math.getStdBody(s.level) * 0.04));
      s.body.筋骨 += gStat; s.body.神魂 += gStat;
      ns.affinity = Math.min(100, ns.affinity + 5);
      if (s.sect && s.sect.unlocked) s.sect.incense = (s.sect.incense || 0) + 8;
      const msg = `与【${npc.name.replace(/\{name\}/g, s.name)}】切磋获胜！筋骨+${BMYL.Constants.fmtNum(gStat)}、神魂+${BMYL.Constants.fmtNum(gStat)}${s.sect && s.sect.unlocked ? "、香火+8" : ""}（30天后可再战）！`;
      BMYL.State.addLog(s, msg, "epic");
      BMYL.State.save(s);
      return { ok: true, win: true, msg };
    }
    ns.enmity = Math.min(100, ns.enmity + 4);
    s.hp = Math.max(1, Math.round(st.hpMax * 0.7));
    const msg = `与【${npc.name.replace(/\{name\}/g, s.name)}】切磋惜败（对方境界更高），需调息后再战。`;
    BMYL.State.addLog(s, msg, "warn");
    BMYL.State.save(s);
    return { ok: true, win: false, msg };
  }

  function requestNpcCommission(s, npcId) {
    const gate = checkNpcGate(s, npcId);
    if (!gate.ok) return gate;
    const npc = gate.npc;
    const ns = ensureNpc(s, npcId);
    if (s.time.totalDays < (ns.commCd || 0)) {
      return { ok: false, msg: `对方暂无新委任，请 ${ns.commCd - s.time.totalDays} 天后再询。` };
    }
    if (ns.affinity < 20) return { ok: false, msg: "好感不足 20，对方不愿委任重事（先拜访或赠礼）。" };
    if ((s.items["CAO-001"] || 0) < 2) return { ok: false, msg: "需携带 2 株青芜草作为信物酬劳。" };
    s.items["CAO-001"] -= 2;
    ns.commDone += 1;
    ns.commCd = s.time.totalDays + 60;
    ns.affinity = Math.min(100, ns.affinity + 10);
    const curName = BMYL.Constants.getCurrencyName(s.level);
    const stGain = 22 + s.level * 2;
    const essGain = 8 + Math.round(s.level * 0.5);
    s.stones += stGain; s.ess += essGain;
    if (s.sect && s.sect.unlocked) s.sect.incense = (s.sect.incense || 0) + 20;
    const msg = `完成【${npc.name.replace(/\{name\}/g, s.name)}】私下委任！得${curName}+${stGain}、道源+${essGain}${s.sect && s.sect.unlocked ? "、香火+20" : ""}！`;
    BMYL.State.addLog(s, msg, "epic");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  function sectDiplomacyAction(s, factionKey, act) {
    if (!s.sect || !s.sect.unlocked) return { ok: false, msg: "尚未开山立万炉宗（第15章解锁），不可开展宗门外交！" };
    s.diplomacy = s.diplomacy || {};
    const f = s.diplomacy[factionKey];
    if (!f) return { ok: false, msg: "无此宗门势力。" };
    if (!isFactionAccessible(s, factionKey)) {
      return { ok: false, msg: `尚未踏入【${f.world || "该界域"}】或未至第 ${f.minCh || 1} 章，无法接触【${f.name}】！` };
    }
    const curName = BMYL.Constants.getCurrencyName(s.level);
    if (act === "trade") {
      if (s.time.totalDays < (f.tradeCd || 0)) {
        return { ok: false, msg: `商队尚未返程，请 ${f.tradeCd - s.time.totalDays} 天后再与【${f.name}】互市。` };
      }
      if (s.stones < 20) return { ok: false, msg: `互市需 20 ${curName}本金。` };
      s.stones -= 20;
      f.tradeCd = s.time.totalDays + 30;
      s.items["CAO-009"] = (s.items["CAO-009"] || 0) + 2;
      s.items["CAI-001"] = (s.items["CAI-001"] || 0) + 2;
      f.rel = Math.min(100, f.rel + 8);
      const msg = `与【${f.name}】互市交易：得宁神花×2、粗灵铁×2，关系+8（${f.rel}，30天后可再互市）。`;
      BMYL.State.addLog(s, msg, "good"); BMYL.State.save(s);
      return { ok: true, msg };
    }
    if (act === "ally") {
      if (f.rel < 30) return { ok: false, msg: `需先通过互市将【${f.name}】关系升至 ≥30（当前 ${f.rel}）。` };
      f.allied = true;
      if (s.sect) s.sect.incense = (s.sect.incense || 0) + 60;
      const msg = `与【${f.name}】正式缔结仙盟！宗门香火+60！`;
      BMYL.State.addLog(s, msg, "epic"); BMYL.State.save(s);
      return { ok: true, msg };
    }
    // raid 征伐掠夺（必须达标战力 + 90天冷却，杜绝无限白嫖刷钱漏洞！）
    if (s.time.totalDays < (f.raidCd || 0)) {
      return { ok: false, msg: `山门刚经过征伐休整，请 ${f.raidCd - s.time.totalDays} 天后再出兵。` };
    }
    if (s.level + 5 < (f.minLv || 1)) {
      return { ok: false, msg: `实力不足以撼动【${f.name}】（建议达 Lv${Math.max(1, (f.minLv || 1) - 5)} 以上）！` };
    }
    f.raidCd = s.time.totalDays + 90;
    const gainSt = 45 + s.level * 3;
    const gainEss = 18 + Math.round(s.level * 0.6);
    s.stones += gainSt; s.ess += gainEss;
    s.karma.debt = (s.karma.debt || 0) + 6;
    f.rel = Math.max(-100, f.rel - 25);
    f.allied = false;
    const msg = `率众征伐【${f.name}】！掠得${curName}+${gainSt}、道源+${gainEss}（业力+6，关系 ${f.rel}，90天后可再伐）！`;
    BMYL.State.addLog(s, msg, "warn"); BMYL.State.save(s);
    return { ok: true, msg };
  }

  function buyGrandItem(s, glId) {
    const gl = BMYL.GrandLibrary;
    const it = gl && gl.findById(glId);
    if (!it) return { ok: false, msg: "无此物品。" };
    if (s.level < it.unlockLv) return { ok: false, msg: `尚未激活！需达 Lv${it.unlockLv} 方可购入。` };
    if (s.stones < it.price) return { ok: false, msg: `${BMYL.Constants.getCurrencyName(s.level)}不足（需 ${it.price}）。` };
    s.stones -= it.price;
    if (!BMYL.Catalog.items[it.id]) {
      BMYL.Catalog.items[it.id] = {
        id: it.id, name: `${it.rankLabel}·${it.quality}·${it.name}`, cat: it.cat === "treasure" ? "mat" : it.cat,
        tier: it.rank, grade: it.quality, eq: it.rank * 4, price: it.price, elem: it.elem, desc: it.desc,
        effect: it.cat === "pill" ? { hpPct: 0.25 + it.qualIdx * 0.12, qiPct: 0.25 + it.qualIdx * 0.12, toxin: +(0.8 * gl.QUAL_TOX[it.qualIdx]).toFixed(2) } : null
      };
    }
    s.items[it.id] = (s.items[it.id] || 0) + 1;
    BMYL.Audio.click();
    const msg = `购得 ${it.rankLabel}·${it.quality}【${it.name}】×1！`;
    BMYL.State.addLog(s, msg, "good");
    BMYL.State.save(s);
    return { ok: true, msg };
  }

  return {
    applyEffect, addMastery, checkAutoLevelUp, performAction, advanceDays, tickLife, seclude, applyMajorBreakthrough,
    unlockGardenPlot, plantCrop, fertilizePlot, harvestPlot, forgeItem, buyItem, sellItem,
    buyAndLearnScroll, craftTalisman, deployFormation,
    startRecast, feedLaojun, switchMeridianMode, toggleInsideWorld, resolvePact, buyAuctionLot, consignPillAuction, nurtureSectSpirit,
    startAuctionBid, raiseAuctionBid, cancelAuctionBid,
    recruitDisciple, setDiscipleRole, dispatchDisciple, advanceCompanionQuest,
    fuseFlameIntoTech, certifyAlchemist, engraveDanWen, enterSecretValley, resolveXiaoman, resolvePillThunder, completeHuafan,
    climbPagoda, challengeArena, promoteSectRole,
    setPlaystyle, getSideQuestProgress, claimSideQuest, evolvePet,
    equipTech, equipTreasure, unequipTreasure, buyTech, buyTreasure, buyGrandItem, cookFood,
    isNpcAccessible, isNpcSocialAllowed, getAccessibleNpcs, isFactionAccessible, upgradeFacility,
    visitNpc, giftNpc, sparNpc, requestNpcCommission, sectDiplomacyAction,
    getTribulationProfile, startTribulation, stepTribulation,
    brewPill, salvageItem, warmFurnace, useItem, attemptTrial, advanceChapter
  };
})();
