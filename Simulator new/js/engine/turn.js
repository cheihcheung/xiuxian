/* 一旬七步结算引擎、天衡账本、丹印炼丹、炉解回收、温炉、升级与事件判定 */
window.BMYL = window.BMYL || {};

BMYL.Turn = (function () {
  // 执行效果包
  function applyEffect(s, eff) {
    if (!eff) return [];
    const notes = [];
    const st = BMYL.Math.calcStats(s);
    if (eff.exp) {
      s.exp += eff.exp;
      notes.push(`修为+${eff.exp}`);
    }
    if (eff.stones) {
      s.stones = Math.max(0, s.stones + eff.stones);
      notes.push(`灵石${eff.stones > 0 ? "+" : ""}${eff.stones}`);
    }
    if (eff.ess) {
      s.ess = Math.max(0, s.ess + eff.ess);
      notes.push(`源质${eff.ess > 0 ? "+" : ""}${eff.ess}`);
    }
    if (eff.wish) {
      s.wish = Math.max(0, s.wish + eff.wish);
      notes.push(`灵愿+${eff.wish}`);
    }
    if (eff.sectContrib) {
      s.sectContrib += eff.sectContrib;
      notes.push(`炉勋+${eff.sectContrib}`);
    }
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
    if (eff.turbidity) { s.estate.turbidity = Math.max(0, s.estate.turbidity + eff.turbidity); notes.push(`浊气${eff.turbidity > 0 ? "+" : ""}${eff.turbidity}`); }
    if (eff.fieldFert) { s.estate.fieldFert = Math.max(0, Math.min(3, s.estate.fieldFert + eff.fieldFert)); notes.push(`田力+${eff.fieldFert}`); }
    if (eff.wallAdd) { s.furnace.wall = Math.max(0, Math.min(s.furnace.wallMax, s.furnace.wall + eff.wallAdd)); notes.push(`炉壁${eff.wallAdd > 0 ? "+" : ""}${eff.wallAdd}`); }
    if (eff.body) {
      Object.entries(eff.body).forEach(([k, v]) => {
        s.body[k] = Math.max(10, s.body[k] + v);
        notes.push(`${k}+${v}`);
      });
    }
    if (eff.dao) {
      Object.entries(eff.dao).forEach(([k, v]) => {
        s.daoHeart[k] = +((s.daoHeart[k] || 1) + v).toFixed(1);
      });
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
        const capAdd = s.lifespan.base * 0.5;
        const add = Math.round(Math.min(capAdd - s.lifespan.bonus, s.lifespan.base * eff.lifespanAdd * mult));
        s.lifespan.bonus = Math.max(0, s.lifespan.bonus + add);
        s.lifespan.max = s.lifespan.base + s.lifespan.bonus;
        s.lifespan.lifePillUses = uses + 1;
        notes.push(`延寿+${add}岁`);
      } else {
        notes.push("耐药已尽，延寿无效");
      }
    }
    if (eff.expBuff) {
      s.buffs.expBonus = Math.max(s.buffs.expBonus, eff.expBuff);
      s.buffs.expBonusXun = 3;
      notes.push(`修速+${Math.round(eff.expBuff * 100)}%(3旬)`);
    }
    checkAutoLevelUp(s);
    BMYL.Math.assertConservation(s);
    return notes;
  }

  // 自动升级（遇到大境界道试门停住等突破）
  function checkAutoLevelUp(s) {
    const gates = [9, 15, 20, 24, 32, 38, 44, 50];
    let leveled = false;

    // 凡人 Lv0 → 引灵 Lv1 序章突破
    if (s.level === 0 && s.exp >= 60) {
      s.exp -= 60;
      s.level = 1;
      s.body = { 筋骨: 20, 经脉: 20, 丹田: 20, 神魂: 20 };
      if (s.constiMod) {
        Object.entries(s.constiMod).forEach(([k, v]) => { s.body[k] += v * 5; });
      }
      s.lifespan.base = 100;
      s.lifespan.max = 100 + s.lifespan.bonus;
      const st = BMYL.Math.calcStats(s);
      s.hp = st.hpMax; s.qi = st.qiMax;
      BMYL.State.addLog(s, "感气→引气→开脉一气呵成！你正式踏入【引灵一层】，寿元重设为 100 岁！", "epic");
      BMYL.State.recordChronicle(s, "入道", "完成凡人序章，开脉成功，正式踏入引灵一层（寿元100岁）。");
      BMYL.Audio.breakthrough();
      leveled = true;
    }

    while (s.level > 0 && s.level < 60) {
      if (gates.includes(s.level)) break; // 需道试
      const need = BMYL.Math.getExpNext(s.level);
      if (need > 0 && s.exp >= need) {
        const oldLv = s.level;
        s.exp -= need;
        s.level += 1;
        BMYL.Math.growBodyOnLevelUp(s, oldLv, s.level);
        const st = BMYL.Math.calcStats(s);
        s.hp = st.hpMax;
        s.qi = st.qiMax;
        BMYL.State.addLog(s, `修为圆满，晋升【${BMYL.Math.getRealmLabel(s.level)}】！体魄与气血灵力水涨船高。`, "epic");
        leveled = true;
      } else {
        break;
      }
    }
    return leveled;
  }

  // 百炼炉·丹印炼丹（有方有料且丹品≤炉阶必出极品）
  function brewPill(s, pillId) {
    const pill = BMYL.Catalog.items[pillId];
    if (!pill || pill.cat !== "pill" || !pill.recipe) return { ok: false, msg: "无此丹方。" };
    const fTier = BMYL.Constants.FURNACE_TIERS.find(t => t.key === s.furnace.tierKey) || BMYL.Constants.FURNACE_TIERS[0];
    if (pill.tier > fTier.maxPillTier) {
      return { ok: false, msg: `炉阶不足！当前【${fTier.name}】最高可炼 ${fTier.maxPillTier} 转丹。` };
    }
    for (const [matId, qty] of Object.entries(pill.recipe)) {
      if ((s.items[matId] || 0) < qty) {
        const mi = BMYL.Catalog.items[matId];
        return { ok: false, msg: `缺材：${mi ? mi.name : matId} ×${qty}` };
      }
    }
    // 扣材
    for (const [matId, qty] of Object.entries(pill.recipe)) {
      s.items[matId] -= qty;
    }
    // 丹印必极品
    const hasDanSeal = s.furnace.seals.includes("dan");
    const qtyOut = hasDanSeal ? 2 : 1;
    s.items[pillId] = (s.items[pillId] || 0) + qtyOut;
    s.items["HUI-01"] = (s.items["HUI-01"] || 0) + 1; // 丹渣化灰入账
    s.estate.turbidity += 0.5;
    s.furnace.temp = Math.min(100, s.furnace.temp + 6);
    if (s.furnace.wall < 50 && Math.random() < 0.15) {
      s.furnace.wall = Math.max(0, s.furnace.wall - 5);
    }
    s.exp += 18 + pill.tier * 12;
    checkAutoLevelUp(s);
    BMYL.Audio.alchemy();
    const msg = hasDanSeal
      ? `丹印·百炼成丹！得极品【${pill.name}】×${qtyOut}，丹渣化作回元灰+1（守恒入账）。`
      : `炼成【${pill.name}】×1，留少量丹渣入灰账。`;
    BMYL.State.addLog(s, msg, "good");
    return { ok: true, msg };
  }

  // 炉解回收（80% 以内返还，符合守恒四律）
  function salvageItem(s, itemId) {
    const info = BMYL.Catalog.items[itemId];
    if (!info || (s.items[itemId] || 0) <= 0) return { ok: false, msg: "库存不足。" };
    s.items[itemId] -= 1;
    const ruinBonus = s.location === "guixu" ? 1.5 : 1.0;
    const essGain = Math.max(1, Math.round(info.eq * 0.78 * ruinBonus));
    s.ess += essGain;
    s.items["HUI-01"] = (s.items["HUI-01"] || 0) + 1;
    s.estate.turbidity = +(s.estate.turbidity + 0.3).toFixed(1);
    BMYL.Audio.hit(false);
    const msg = `炉解【${info.name}】→ 源质+${essGain}，回元灰+1，浊气+0.3（回收<100%）。`;
    BMYL.State.addLog(s, msg, "good");
    return { ok: true, msg };
  }

  // 温炉修壁
  function warmFurnace(s) {
    const fTier = BMYL.Constants.FURNACE_TIERS.find(t => t.key === s.furnace.tierKey) || BMYL.Constants.FURNACE_TIERS[0];
    const cap = s.chapter < 9 ? 70 : fTier.maxWall;
    if (s.furnace.wall >= cap) {
      return { ok: false, msg: s.chapter < 9 ? "炉壁当前最多温至 70（微裂），须第9章谢观澜照影器炉方能彻底修复！" : "炉壁已完好无损！" };
    }
    if ((s.items["CAI-001"] || 0) < 2 || s.stones < 1) {
      return { ok: false, msg: "温炉需：炉材·粗灵铁×2 与 灵石×1。" };
    }
    s.items["CAI-001"] -= 2;
    s.stones -= 1;
    s.furnace.wall = Math.min(cap, s.furnace.wall + fTier.warmGain);
    s.furnace.temp = Math.max(25, s.furnace.temp - 20);
    s.items["HUI-01"] = (s.items["HUI-01"] || 0) + 1;
    BMYL.Audio.shield();
    const msg = `温炉完毕，炉壁耐久升至 ${s.furnace.wall}/${fTier.maxWall}，刮得炉壁灰+1。`;
    BMYL.State.addLog(s, msg, "good");
    return { ok: true, msg };
  }

  // 服用丹药 / 灵食
  function useItem(s, itemId) {
    const info = BMYL.Catalog.items[itemId];
    if (!info || (s.items[itemId] || 0) <= 0) return { ok: false, msg: "没有此物。" };
    if (!info.effect) return { ok: false, msg: "此物不可直接服用。" };
    s.items[itemId] -= 1;
    const eff = Object.assign({}, info.effect);
    // 丹毒 3 层减半
    if (info.cat === "pill" && s.status.pillToxin >= 3 && (eff.toxin || 0) > 0) {
      if (eff.hpPct) eff.hpPct *= 0.5;
      if (eff.qiPct) eff.qiPct *= 0.5;
      BMYL.State.addLog(s, "丹毒已叠满3层！此次药效减半，请速服净尘丹/清心丹或停丹休养。", "warn");
    }
    const notes = applyEffect(s, eff);
    BMYL.Audio.heal();
    const msg = `服用【${info.name}】：${notes.join("，") || "气息一清"}`;
    BMYL.State.addLog(s, msg, "good");
    return { ok: true, msg };
  }

  // 一旬七步结算（v0.7 4.3）
  function endXun(s) {
    if (s.ended) return { ok: false, msg: "此生已至终局。" };
    const st = BMYL.Math.calcStats(s);
    const season = BMYL.Constants.SEASONS[s.time.seasonIdx];
    const act = s.selectedAction || "cultivate";
    const summary = [];

    // 1–2. 环境与灵潮
    const xunSpent = act === "retreat" ? 3 : 1;

    // 3. 主行动结算
    if (act === "cultivate" || act === "retreat") {
      const spd = BMYL.Math.calcCultSpeed(s, act === "retreat");
      const gain = spd.value * xunSpent;
      s.exp += gain;
      s.load = Math.max(0, s.load - Math.round(st.safeLoad * 0.1 * xunSpent));
      summary.push(`${act === "retreat" ? "闭关三旬" : "吐纳"}：修为+${gain}${spd.capped ? "(触容量顶)" : ""}`);
    } else if (act === "alchemy") {
      const target = (s.items["CAO-001"] >= 1 && s.items["CAO-002"] >= 1 && s.items["CAO-075"] >= 1) ? "DAN-001" : (s.items["CAO-001"] >= 1 && s.items["CAO-075"] >= 1) ? "DAN-002" : null;
      if (target) {
        const res = brewPill(s, target);
        summary.push(res.msg);
      } else {
        s.items["HUI-01"] = (s.items["HUI-01"] || 0) + 1;
        s.exp += 15;
        summary.push("缺材无法成丹，整理药渣得回元灰+1、修为+15");
      }
    } else if (act === "farm") {
      const fertMul = 1 + (s.estate.fieldFert * 0.08);
      const grass = Math.max(1, Math.round(2 * season.farmMul * fertMul));
      s.items["CAO-001"] = (s.items["CAO-001"] || 0) + grass;
      s.items["CAO-002"] = (s.items["CAO-002"] || 0) + 1;
      s.items["CAO-003"] = (s.items["CAO-003"] || 0) + 1;
      s.items["CAO-075"] = (s.items["CAO-075"] || 0) + 1;
      if ((s.items["HUI-01"] || 0) > 0 && s.estate.fieldFert < 3) {
        s.items["HUI-01"] -= 1;
        s.estate.fieldFert += 1;
      }
      s.exp += 20;
      summary.push(`灵田丰收：青芜草+${grass}、回春花+1、灵谷+1、灵泉+1`);
    } else if (act === "body") {
      if (st.loadPct > 80) {
        s.load = Math.max(0, s.load - Math.round(st.safeLoad * 0.35));
        summary.push("负荷过高未敢硬练，改行卸力调息（负荷-35%）");
      } else {
        const gain = Math.round((s.level >= 10 ? 4 : 2) * season.bodyMul);
        const cap = Math.round(BMYL.Math.getStdBody(s.level) * 1.25);
        s.body.筋骨 = Math.min(cap, s.body.筋骨 + gain);
        s.body.丹田 = Math.min(cap, s.body.丹田 + Math.max(1, Math.round(gain * 0.7)));
        s.load = Math.max(0, s.load - Math.round(st.safeLoad * 0.4));
        summary.push(`淬体有成：筋骨+${gain}，负荷回落40%`);
      }
    } else if (act === "explore") {
      const loc = BMYL.Constants.LOCATIONS.find(l => l.id === s.location) || BMYL.Constants.LOCATIONS[0];
      const roll = Math.random();
      if (roll < 0.28) {
        // 触发奇遇
        const enc = pickEncounter(s);
        if (enc) {
          applyEffect(s, enc.eff);
          BMYL.State.recordChronicle(s, "奇遇", `于${loc.name}触发奇遇【${enc.name}】：${enc.text}`);
          summary.push(`奇遇【${enc.name}】！`);
          return finalizeTurn(s, xunSpent, summary, { kind: "encounter", data: enc });
        }
      }
      if (roll < 0.66) {
        // 触发遭遇战
        const mobs = BMYL.Enemies.makeExploreEncounter(loc);
        summary.push(`于${loc.name}游历遭遇敌袭！`);
        return finalizeTurn(s, xunSpent, summary, { kind: "combat", mobs });
      }
      const stoneGain = Math.round((3 + loc.danger * 2 + Math.random() * 4) * season.exploreMul);
      const essGain = Math.round(4 + loc.danger * 3);
      s.stones += stoneGain;
      s.ess += essGain;
      s.items["CAO-001"] = (s.items["CAO-001"] || 0) + 1;
      s.exp += 28 + loc.danger * 12;
      summary.push(`游历采集：灵石+${stoneGain}、源质+${essGain}、青芜草+1`);
    } else if (act === "heal") {
      s.hp = st.hpMax;
      s.qi = st.qiMax;
      s.load = Math.max(0, s.load - Math.round(st.safeLoad * 0.55));
      s.status.pillToxin = Math.max(0, +(s.status.pillToxin - 1.0).toFixed(1));
      s.status.heartDemon = Math.max(0, s.status.heartDemon - 10);
      summary.push("静室调息：气血灵力回满，丹毒-1，负荷大幅回落");
    } else if (act === "warm") {
      const wr = warmFurnace(s);
      summary.push(wr.msg);
    } else if (act === "talk") {
      s.status.heartDemon = Math.max(0, s.status.heartDemon - 12);
      s.status.mood = Math.min(100, s.status.mood + 15);
      s.insightBonus = Math.min(20, (s.insightBonus || 0) + 1);
      s.exp += 22;
      summary.push("围炉夜话：心魔-12、心情+15、悟性+1");
    }

    // 3b. 归庐洞府自动闭合账本（v0.8 4.2：Ch6 开启后每旬结算）
    if (s.estate.unlocked) {
      const arrLv = s.estate.facilities.array || 1;
      const net = Math.round((16.7 * (0.7 + arrLv * 0.35) + (s.sect.unlocked ? 60 : 0)) * xunSpent);
      s.stones += Math.max(2, Math.round(net * 0.5));
      s.estate.turbidity = +(s.estate.turbidity + 1.3 * xunSpent).toFixed(1);
      s.estate.lastNet = net;
      if (s.estate.turbidity >= 20) {
        s.estate.veinHealth = Math.max(20, s.estate.veinHealth - 6);
        summary.push("天衡预警：浊气≥20，地脉受损，请服化浊丹或休耕！");
      }
    }

    // 4. 状态自然变化
    if (s.buffs.expBonusXun > 0) {
      s.buffs.expBonusXun = Math.max(0, s.buffs.expBonusXun - xunSpent);
      if (s.buffs.expBonusXun === 0) s.buffs.expBonus = 0;
    }
    const newSt = BMYL.Math.calcStats(s);
    s.hp = Math.min(newSt.hpMax, s.hp + Math.round(newSt.hpMax * 0.15));
    s.qi = Math.min(newSt.qiMax, s.qi + Math.round(newSt.qiMax * 0.2));

    // 5. 旬末事件骰（1d100）
    let modalEvent = null;
    if (act !== "retreat") {
      modalEvent = rollXunEvent(s);
    }

    return finalizeTurn(s, xunSpent, summary, modalEvent ? { kind: "event", data: modalEvent } : null);
  }

  function finalizeTurn(s, xunSpent, summary, followup) {
    checkAutoLevelUp(s);
    // 7. 推进时间（1 岁 = 4 季 = 12 旬）
    for (let i = 0; i < xunSpent; i++) {
      s.time.totalXun += 1;
      s.time.xun += 1;
      if (s.time.xun > 3) {
        s.time.xun = 1;
        s.time.seasonIdx += 1;
        if (s.time.seasonIdx > 3) {
          s.time.seasonIdx = 0;
          s.time.year += 1;
          s.age += 1;
          // 灵潮切换
          const tr = Math.random();
          s.world.tide = tr < 0.22 ? "小年" : tr > 0.78 ? "大年" : "平年";
          BMYL.State.addLog(s, `岁首更替！你已 ${s.age} 岁（寿元上限 ${s.lifespan.max}），今年灵潮为【${s.world.tide}】。`, "epic");
        }
      }
    }

    // 守恒断言 & 坐化检查
    const warns = BMYL.Math.assertConservation(s);
    warns.forEach(w => BMYL.State.addLog(s, w, "warn"));
    BMYL.State.addLog(s, summary.join("；"), "good");
    BMYL.Audio.endXun();

    if (s.age >= s.lifespan.max && s.mode === "sandbox") {
      s.ended = true;
      s.endingKey = "zuohua";
      BMYL.State.recordChronicle(s, "坐化", `${s.name}寿至 ${s.age} 岁，大限已至，于炉火旁安然坐化。`);
      return { ok: true, followup: { kind: "death" } };
    }

    BMYL.State.save(s);
    return { ok: true, followup };
  }

  function rollXunEvent(s) {
    const roll = Math.floor(Math.random() * 100) + 1;
    let targetTier = null;
    if (s.world.noEventStreak >= 2) targetTier = "small";
    else if (roll <= 35) { s.world.noEventStreak += 1; return null; }
    else if (roll <= 65) targetTier = "small";
    else if (roll <= 82) targetTier = "opportunity";
    else if (roll <= 93) targetTier = "friction";
    else targetTier = "risk";

    s.world.noEventStreak = 0;
    const loc = BMYL.Constants.LOCATIONS.find(l => l.id === s.location) || BMYL.Constants.LOCATIONS[0];
    const pool = BMYL.Events.XUN_POOL.filter(e =>
      e.tier === targetTier &&
      (e.realm === "any" || e.realm === loc.realm) &&
      ((s.eventsCooldown[e.id] || 0) <= s.time.totalXun)
    );
    if (pool.length === 0) return null;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    s.eventsCooldown[picked.id] = s.time.totalXun + 8;
    return picked;
  }

  function pickEncounter(s) {
    const pool = BMYL.Events.ENCOUNTERS.filter(e => e.minLv <= s.level && !s.encountersDone.includes(e.id));
    if (pool.length === 0) return null;
    const enc = pool[Math.floor(Math.random() * pool.length)];
    s.encountersDone.push(enc.id);
    return enc;
  }

  // 道试突破
  function attemptTrial(s, trialKey) {
    const trial = BMYL.Story.TRIALS[trialKey];
    if (!trial) return { ok: false, msg: "无此道试。" };
    const hasPill = (s.items[trial.pill] || 0) > 0;
    const isCanon = s.mode === "canon";
    const rate = isCanon ? 100 : Math.min(99, 55 + (hasPill ? 30 : 0) + (s.companions.length * 4));
    const roll = Math.floor(Math.random() * 100) + 1;

    if (hasPill) s.items[trial.pill] -= 1;

    if (roll <= rate) {
      const oldLv = s.level;
      s.level = Math.max(s.level + 1, trial.targetLv);
      s.exp = Math.max(0, s.exp - BMYL.Math.getExpNext(oldLv));
      BMYL.Math.growBodyOnLevelUp(s, oldLv, s.level);
      const r = BMYL.Math.getRealm(s.level);
      s.lifespan.base = r.lifespan;
      s.lifespan.max = r.lifespan + s.lifespan.bonus;
      const st = BMYL.Math.calcStats(s);
      s.hp = st.hpMax; s.qi = st.qiMax;
      s.load = 0;
      s.chapterTrialCleared = true;
      BMYL.Audio.breakthrough();
      BMYL.State.addLog(s, `道试【${trial.name}】通过！突破【${trial.targetRealm}】，寿元重设为 ${s.lifespan.max} 岁！`, "epic");
      BMYL.State.recordChronicle(s, "突破", `完成道试「${trial.name}」，正式突破至${trial.targetRealm}（寿元${s.lifespan.max}岁）。`);
      BMYL.State.save(s);
      return { ok: true, passed: true, rate, msg: `心稳炉成！通过道试「${trial.name}」，晋入【${trial.targetRealm}】！` };
    } else {
      const st = BMYL.Math.calcStats(s);
      s.hp = Math.max(1, Math.round(st.hpMax * 0.45));
      s.load = Math.round(st.safeLoad * 0.7);
      s.exp = Math.round(s.exp * 0.85);
      BMYL.Audio.fail();
      BMYL.State.addLog(s, `道试【${trial.name}】受挫（成功率 ${rate}%），气血受损但未毁根基，可调养重试。`, "bad");
      return { ok: true, passed: false, rate, msg: `气机微乱，本次道试受挫（成功率 ${rate}%）。已保住性命，休整后再战！` };
    }
  }

  // 推进正典章节（自动发奖、解锁八印/同伴/残页/四灵/百炉宗）
  function advanceChapter(s) {
    const chObj = BMYL.Story.CHAPTERS.find(c => c.ch === s.chapter);
    if (!chObj) return { ok: false, msg: "已达终章。" };
    const r = chObj.rewards || {};
    applyEffect(s, { exp: r.exp || 0, stones: r.stones || 0, ess: r.ess || 0, items: r.items });

    if (r.seal && !s.furnace.seals.includes(r.seal)) s.furnace.seals.push(r.seal);
    if (r.extraSeals) r.extraSeals.forEach(k => { if (!s.furnace.seals.includes(k)) s.furnace.seals.push(k); });
    if (r.companions) r.companions.forEach(id => { if (!s.companions.includes(id)) s.companions.push(id); });
    if (r.pets) r.pets.forEach(id => { if (!s.pets.includes(id)) s.pets.push(id); });
    if (r.flames) r.flames.forEach(id => { if (!s.flames.includes(id)) s.flames.push(id); });
    if (r.spirits) r.spirits.forEach(id => { if (!s.spirits.includes(id)) s.spirits.push(id); });
    if (r.pages) r.pages.forEach(p => { if (!s.furnace.pages.includes(p)) s.furnace.pages.push(p); });
    if (r.tech && !s.techs.includes(r.tech)) {
      s.techs.push(r.tech);
      const t = BMYL.Catalog.TECHNIQUES.find(x => x.id === r.tech);
      if (t) { s.techName = t.name; s.techConv = t.conv; if (r.tech === "XG-73") s.root.harmonized = true; }
    }
    if (r.clue && !s.clues.includes(r.clue)) s.clues.push(r.clue);
    if (r.wallSet !== undefined) s.furnace.wall = r.wallSet;
    if (r.wallFull) s.furnace.wall = s.furnace.wallMax;
    if (r.furnaceTier) {
      s.furnace.tierKey = r.furnaceTier;
      const ft = BMYL.Constants.FURNACE_TIERS.find(t => t.key === r.furnaceTier);
      if (ft) { s.furnace.wallMax = ft.maxWall; s.furnace.wall = ft.maxWall; }
    }
    if (chObj.ch === 6) s.estate.unlocked = true;
    if (r.sectUnlock) {
      s.sect.unlocked = true;
      s.sect.tierKey = r.sectUnlock;
      const stInfo = BMYL.Constants.SECT_TIERS.find(t => t.key === r.sectUnlock);
      if (stInfo) { s.sect.members = stInfo.members; s.sect.wallDur = stInfo.wall; }
    }

    // 保底把等级带入章节舒适区
    if (s.level < chObj.lvRange[1]) {
      const oldLv = s.level;
      s.level = chObj.lvRange[1];
      BMYL.Math.growBodyOnLevelUp(s, oldLv, s.level);
      const rm = BMYL.Math.getRealm(s.level);
      s.lifespan.base = rm.lifespan;
      s.lifespan.max = rm.lifespan + s.lifespan.bonus;
    }
    const newSt = BMYL.Math.calcStats(s);
    s.hp = newSt.hpMax; s.qi = newSt.qiMax;

    BMYL.State.recordChronicle(s, `第${chObj.ch}章`, `【${chObj.title}】${chObj.summary}`);
    BMYL.State.addLog(s, `完成第${chObj.ch}章【${chObj.title}】！解锁：${chObj.unlockText}`, "epic");

    if (s.chapter < 25) {
      s.chapter += 1;
      s.chapterBossCleared = false;
      s.chapterTrialCleared = false;
      const nextCh = BMYL.Story.CHAPTERS.find(c => c.ch === s.chapter);
      if (nextCh) s.location = nextCh.loc;
    }
    BMYL.Audio.seal();
    BMYL.State.save(s);
    return { ok: true, chObj };
  }

  return {
    applyEffect,
    checkAutoLevelUp,
    brewPill,
    salvageItem,
    warmFurnace,
    useItem,
    endXun,
    attemptTrial,
    advanceChapter
  };
})();
