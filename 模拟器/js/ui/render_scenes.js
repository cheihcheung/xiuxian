/* 五大场景渲染器 v2.3：五气主脉切换 / 炉影淬丹 1→1 / 太上老君养魂投丹与五阶防剧透秘辛 */
window.BMYL = window.BMYL || {};

BMYL.RenderScenes = {
  // 1. 洞府 / 主场景
  stage(app) {
    const s = app.state;
    const host = document.getElementById("view-stage");
    const loc = BMYL.Constants.LOCATIONS.find(l => l.id === s.location) || BMYL.Constants.LOCATIONS[0];
    const chObj = BMYL.Story.CHAPTERS.find(c => c.ch === s.chapter);
    const st = BMYL.Math.calcStats(s);
    const fTier = BMYL.Constants.FURNACE_TIERS.find(t => t.key === s.furnace.tierKey) || BMYL.Constants.FURNACE_TIERS[0];

    const alerts = [];
    if (s.furnace.insideWorld) alerts.push(`<span class="tag-pill cyan">炉中界避祸中（静修+25%）</span>`);
    if (s.laojun && s.laojun.awake) alerts.push(`<span class="tag-pill ${s.laojun.sleeping ? "red" : "gold"}">${s.laojun.sleeping ? "老君沉睡" : `老君魂力 ${s.laojun.soul}`}</span>`);
    if ((s.exposure || 0) >= 40) alerts.push(`<span class="tag-pill ${(s.exposure || 0) >= 60 ? "red" : "ember"}">财露 ${s.exposure}%</span>`);
    if (s.pact && s.pact.active && !s.pact.resolved) alerts.push(`<span class="tag-pill ember">交丹死线 ${s.pact.daysLeft}天（${s.items[s.pact.targetItem] || 0}/${s.pact.targetQty}）</span>`);
    if (s.furnace.wall < 50) alerts.push(`<span class="tag-pill red">炉壁裂纹 ${s.furnace.wall}/${fTier.maxWall}</span>`);
    if (s.status.pillToxin >= 1) alerts.push(`<span class="tag-pill purple">丹毒 ${s.status.pillToxin.toFixed(1)}/3</span>`);
    if (st.loadPct >= 80) alerts.push(`<span class="tag-pill ember">${st.loadLabel} ${st.loadPct}%</span>`);
    if (!alerts.length) alerts.push(`<span class="tag-pill jade">炉火平稳 · 灵机清明</span>`);

    const gateTrialKey = BMYL.Constants.TRIAL_GATES[s.level];
    const expNextNow = BMYL.Math.getExpNext(s.level);
    const canBreakNow = !!gateTrialKey && s.exp >= expNextNow;
    if (canBreakNow) {
      const trObj = BMYL.Story.TRIALS[gateTrialKey];
      alerts.unshift(`<span class="tag-pill gold" style="box-shadow:0 0 10px rgba(255,217,130,0.5);">⚡ 修为圆满！可引雷突破【${trObj ? trObj.targetRealm : "下境"}】</span>`);
    }

    let questHtml = "";
    if (s.mode === "canon" && chObj) {
      const needActs = chObj.minActions && s.chapterActions < chObj.minActions && !s.chapterBossCleared;
      const needBoss = chObj.boss && !s.chapterBossCleared && !needActs;
      const trDef = chObj.trialKey ? BMYL.Story.TRIALS[chObj.trialKey] : null;
      const trialDone = !!s.chapterTrialCleared || !!(trDef && s.level >= trDef.targetLv);
      const needTrial = chObj.trialKey && !trialDone && !needActs && !needBoss;
      const canFinish = !needActs && !needBoss && !needTrial && !chObj.endingGate;
      const beatIdx = needActs ? 1 : needBoss ? 2 : needTrial ? 3 : 4;
      const beatNames = ["起·立矛盾", "承·蓄力", "转·强敌/卡点", "合·质变突破"];
      const beatBar = `<div style="display:flex;gap:4px;margin:4px 0 6px;flex-wrap:wrap;">${beatNames.map((bn, i) => `<span class="tag-pill ${i + 1 === beatIdx ? "gold" : i + 1 < beatIdx ? "jade" : ""}" style="opacity:${i + 1 <= beatIdx ? 1 : 0.45};">${i + 1 < beatIdx ? "✓ " : ""}${bn}</span>`).join("")}</div>`;
      questHtml = `
        <div class="quest-scroll">
          <div class="quest-scroll-head">
            <strong>◈ 第${chObj.ch}章 · ${chObj.title}</strong>
            <span class="tag-pill gold">Lv${chObj.lvRange[0]}–${chObj.lvRange[1]}</span>
          </div>
          ${beatBar}
          <p class="quest-desc">${chObj.summary}</p>
          <div class="quest-req-row">
            ${chObj.minActions ? `<span class="tag-pill ${needActs ? "cyan" : "jade"}">行动 ${Math.min(s.chapterActions, chObj.minActions)}/${chObj.minActions}</span>` : ""}
            ${chObj.boss ? `<span class="tag-pill ${s.chapterBossCleared ? "jade" : "red"}">${s.chapterBossCleared ? "✓ 强敌已破" : "● 待破强敌"}</span>` : ""}
            ${chObj.trialKey ? `<span class="tag-pill ${trialDone ? "jade" : "ember"}">${trialDone ? "✓ 道试已过" : "● 待渡道试"}</span>` : ""}
          </div>
          <div class="quest-actions">
            ${canBreakNow ? `<button class="jade-btn primary sm" id="btn-lv-break" style="box-shadow:0 0 14px rgba(255,217,130,0.55);">⚡ 引雷突破！</button>` : ""}
            ${needBoss ? `<button class="jade-btn primary sm" id="btn-quest-boss">迎战强敌</button>` : ""}
            ${needTrial && !canBreakNow ? `<button class="jade-btn jade sm" id="btn-quest-trial">开启道试</button>` : ""}
            ${chObj.hiddenBoss ? `<button class="jade-btn sm" id="btn-quest-hidden">隐藏源火</button>` : ""}
            ${chObj.endingGate && !needBoss ? `<button class="jade-btn primary sm" id="btn-quest-ending">终局抉择</button>` : ""}
            ${canFinish ? `<button class="jade-btn primary sm" id="btn-quest-next">推进下章</button>` : ""}
            ${s.pact && s.pact.active && !s.pact.resolved && (s.items[s.pact.targetItem] || 0) >= s.pact.targetQty ? `<button class="jade-btn jade sm" id="btn-quest-pact">立即交丹</button>` : ""}
            ${chObj.branch === "xiaoman" && s.xiaoman === "unknown" ? `<button class="jade-btn jade sm" id="btn-quest-xiaoman">丹灵抉择</button>` : ""}
            ${chObj.trialKey === "huashen" && (!s.spiritAttack || !s.spiritAttack.huafanDone) ? `<button class="jade-btn primary sm" id="btn-quest-huafan">化凡悟道</button>` : ""}
            <button class="jade-btn sm" id="btn-quest-replay">剧情回放</button>
          </div>
          ${(() => {
            const sqs = ((BMYL.Quests && BMYL.Quests.SIDE_QUESTS) || [])
              .filter(sq => !(s.claimedSideQuests || []).includes(sq.id) && s.level >= (sq.lvReq || 1))
              .map(sq => ({ sq, p: BMYL.Turn.getSideQuestProgress(s, sq) }))
              .sort((a, b) => Number(b.p.ready) - Number(a.p.ready))
              .slice(0, 3);
            if (!sqs.length) return "";
            return `<div class="stage-sq-tracker">
              ${sqs.map(({ sq, p }) => `
                <div class="stage-sq-row ${p.ready ? "ready" : ""}" data-open-sq-side="1" title="点击打开支线任务中心">
                  <span class="sq-row-title">▸ [支线] ${sq.title}</span>
                  <strong class="sq-row-val">${p.ready ? "待领取 ▸" : p.label}</strong>
                </div>`).join("")}
            </div>`;
          })()}
        </div>`;
    } else if (s.mode === "sandbox") {
      const gateLv = Number(Object.keys(BMYL.Constants.TRIAL_GATES).find(g => s.level <= Number(g)));
      const tk = BMYL.Constants.TRIAL_GATES[gateLv];
      const canBreak = s.level === gateLv && s.exp >= BMYL.Math.getExpNext(s.level);
      questHtml = `
        <div class="quest-scroll">
          <div class="quest-scroll-head">
            <strong>◈ 沙盒仙途</strong>
            <span class="tag-pill cyan">${s.age}/${s.lifespan.max}岁</span>
          </div>
          <p class="quest-desc">${s.level === 0 ? "凡人阶段：积攒 80 修为即可开脉踏入【炼气一层】！" : `真实寿元倒计时，三界二十七境共 ${BMYL.Constants.MAX_LEVEL} 级。`}</p>
          <div class="quest-actions">
            ${canBreak && tk ? `<button class="jade-btn primary sm" id="btn-sb-trial">渡劫突破</button>` : ""}
            <button class="jade-btn sm" id="btn-sb-explore">就地历练</button>
            <button class="jade-btn sm" id="btn-sb-chr">传记导出</button>
          </div>
        </div>`;
    }

    // 首页百艺入口（严格循序渐进：Lv1 杂役开局仅开 6 项基础功能，其余随剧情/资源/境界解锁！）
    const claimableSq = ((BMYL.Quests && BMYL.Quests.SIDE_QUESTS) || []).filter(sq => BMYL.Turn.getSideQuestProgress(s, sq).ready).length;
    const hasGearUnlock = s.chapter >= 2 || (s.ownedTechs || []).length > 1 || (s.ownedTreasures || []).length > 0 || s.forgedItems.length > 0;
    const metNpcCnt = BMYL.Turn.getAccessibleNpcs(s).length;
    const rawEntries = [
      { key: "quests",    label: "任务中心", icon: "medal",   unlocked: true, sub: claimableSq ? `待领取 ${claimableSq}` : `主线第${s.chapter}章`, focal: claimableSq > 0, act: () => BMYL.RenderModals.openQuests(app, "side") },
      { key: "bag",       label: "储物袋",   icon: "qi",      unlocked: true, sub: "4列格子", act: () => BMYL.RenderModals.openBag(app) },
      { key: "market",    label: "云梦坊市", icon: "stone",   unlocked: true, sub: "买卖/功法", act: () => BMYL.RenderModals.openMarket(app) },
      { key: "npcs",      label: "人物志",   icon: "party",   unlocked: true, sub: `已识 ${metNpcCnt} 人`, act: () => BMYL.RenderModals.openNpcs(app) },
      { key: "catalog",   label: "百艺图鉴", icon: "map",     unlocked: true, sub: `谱${BMYL.GrandLibrary ? `${BMYL.GrandLibrary.countUnlocked(s.level)}/${BMYL.GrandLibrary.total}` : 731}`, act: () => BMYL.RenderModals.openCatalog(app) },
      { key: "map",       label: "三界舆图", icon: "map",     unlocked: true, sub: loc.realm, act: () => app.switchScene("map") },
      { key: "furnace",   label: "百炼炉",   icon: "furnace", unlocked: BMYL.State.isUnlocked(s, "furnace"), hint: "完成第1章坠崖拾炉与偷丹激活后解锁", sub: fTier.name, focal: true, act: () => app.switchScene("furnace") },
      { key: "garden",    label: "墙角药圃", icon: "herb",    unlocked: BMYL.State.isUnlocked(s, "furnace"), hint: "完成第1章坠崖拾炉与偷丹激活后解锁", sub: "五性炉灰", act: () => { app.furnaceTab = "garden"; app.switchScene("furnace"); } },
      { key: "gear",      label: "心法法宝", icon: "repair",  unlocked: hasGearUnlock, hint: "获得第2部功法或第1件法宝后解锁", sub: `戴${(s.equippedTreasures || []).length}/4`, act: () => BMYL.RenderModals.openGear(app) },
      { key: "party",     label: "众灵道侣", icon: "party",   unlocked: s.chapter >= 2 || s.companions.length > 0, hint: "第2章结识苏青梧等同伴后解锁", sub: `出战${Math.min(5, 1 + s.companions.length)}/5`, act: () => app.switchScene("party") },
      { key: "valley",    label: "秘境谷",   icon: "compass", unlocked: s.chapter >= 2 || s.level >= 2, hint: "晋升 Lv2 或进入第2章后解锁", sub: "三层深入", act: () => BMYL.RenderModals.openSecretValleys(app) },
      { key: "pets",      label: "灵宠进化", icon: "wish",    unlocked: (s.pets || []).length > 0, hint: "收服第一只灵宠后解锁", sub: `${(s.pets || []).length}/8 三阶`, act: () => BMYL.RenderModals.openPetEvo(app) },
      { key: "alchemy",   label: "丹房炼丹", icon: "herb",    unlocked: BMYL.State.isUnlocked(s, "alchemy"), hint: "第3章清序使上山后解锁", sub: "必出极品", act: () => { app.furnaceTab = "dan"; app.switchScene("furnace"); } },
      { key: "forge",     label: "炉铸炼器", icon: "repair",  unlocked: BMYL.State.isUnlocked(s, "forge"), hint: "第3章开启器坊后解锁", sub: "16件配方", act: () => { app.furnaceTab = "forge"; app.switchScene("furnace"); } },
      { key: "estate",    label: "洞府道场", icon: "estate",  unlocked: BMYL.State.isUnlocked(s, "estate"), hint: "第6章抵丹霞城后解锁", sub: "天衡/香火", act: () => app.switchScene("estate") },
      { key: "guild",     label: "丹师公会", icon: "medal",   unlocked: s.chapter >= 6 || s.level >= 11, hint: "第6章或筑基(Lv11)后解锁", sub: `${s.alchemistRank ? `${s.alchemistRank}品丹师` : "未认证"}`, act: () => BMYL.RenderModals.openAlchemistGuild(app) },
      { key: "auction",   label: "坊市拍卖", icon: "wish",    unlocked: s.chapter >= 6 || s.level >= 11, hint: "第6章或筑基(Lv11)后解锁", sub: "竞价/寄售", act: () => BMYL.RenderModals.openAuction(app) },
      { key: "pagoda",    label: "炼气塔",   icon: "body",    unlocked: s.chapter >= 8 || s.level >= 15, hint: "第8章或 Lv15 后解锁", sub: `通${s.pagodaBest || 0}/9层`, act: () => BMYL.RenderModals.openPagoda(app) },
      { key: "arena",     label: "强榜擂台", icon: "qi",      unlocked: s.chapter >= 8 || s.level >= 15, hint: "第8章或 Lv15 后解锁", sub: `胜${(s.arenaBeaten || []).length}/5`, act: () => BMYL.RenderModals.openArena(app) },
      { key: "diplomacy", label: "宗门外交", icon: "wish",    unlocked: !!(s.sect && s.sect.unlocked), hint: "第15章开山立万炉宗后解锁", sub: "5方势力", act: () => BMYL.RenderModals.openSectDiplomacy(app) }
    ];
    rawEntries.sort((a, b) => Number(b.unlocked) - Number(a.unlocked));

    const lastLog = s.logs[0];
    const mMode = (s.meridian && s.meridian.mode) || "balance";
    const mDefs = BMYL.Constants.MERIDIAN_MODES || [];
    const mCur = mDefs.find(m => m.key === mMode) || mDefs[0] || { label: "均衡", desc: "" };
    const meridianHtml = `
      <div class="cycle-ribbon" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:6px 0 2px;padding:6px 10px;border-color:rgba(123,227,190,0.4);background:rgba(10,24,26,0.68);">
        <strong style="color:var(--jade-bright);white-space:nowrap;font-size:12px;">◈ 五气轮转：</strong>
        ${mDefs.map(m => {
          const locked = s.level < m.minLv;
          const active = m.key === mMode;
          return `<button class="filter-pill ${active ? "active" : ""}" data-meridian="${m.key}" style="${locked ? "opacity:0.48;" : ""}font-size:11.5px;padding:3px 8px;" title="${m.desc}${locked ? `（Lv${m.minLv}解锁）` : ""}">${locked ? "🔒" : ""}${m.label}</button>`;
        }).join("")}
        <small style="color:var(--text-dim);margin-left:auto;font-size:11px;">${mCur.desc || ""}</small>
      </div>`;

    host.innerHTML = `
      <div class="scene-backdrop-box ${loc.cls}">
        ${BMYL.Icons.sceneLandscape(loc.cls)}

        <div class="stage-top-bar">
          <div class="stage-title-plaque">
            <h2>${loc.name}</h2>
            <p>${loc.desc}</p>
            <div class="stage-pill-row">${alerts.join("")}</div>
          </div>
          ${questHtml}
        </div>

        <div class="stage-hotspots-wrap">
          ${meridianHtml}
          <div class="entry-grid">
            ${rawEntries.map((en, i) => `
              <button class="entry-tile ${en.focal && en.unlocked ? "focal" : ""} ${!en.unlocked ? "locked" : ""}" data-entry-idx="${i}">
                ${BMYL.Icons.small(en.icon)}
                <strong>${en.unlocked ? en.label : `🔒 ${en.label}`}</strong>
                <small>${en.unlocked ? en.sub : "待解锁"}</small>
              </button>`).join("")}
          </div>
          <div class="recent-log-bar" id="btn-open-log-history" style="cursor:pointer;">
            <span>◈ ${lastLog ? `${lastLog.tag}：${lastLog.text}` : "炉火初燃。"}</span>
            <span class="tag-pill gold">记录</span>
          </div>
        </div>
      </div>`;

    host.querySelectorAll("[data-entry-idx]").forEach(btn => {
      const en = rawEntries[+btn.dataset.entryIdx];
      btn.addEventListener("click", () => {
        if (!en.unlocked) {
          const rule = BMYL.Constants.UNLOCK_RULES.find(r => r.key === en.key);
          app.toast(`尚未解锁：${en.hint || (rule ? rule.hint : "请推进主线")}`, "bad");
          return;
        }
        en.act();
      });
    });

    host.querySelectorAll("[data-meridian]").forEach(btn => {
      btn.addEventListener("click", () => {
        const res = BMYL.Turn.switchMeridianMode(s, btn.dataset.meridian);
        app.toast(res.msg, res.ok ? "good" : "bad");
        if (res.ok) app.renderAll();
      });
    });

    host.querySelectorAll("[data-open-sq-side]").forEach(el => el.addEventListener("click", () => BMYL.RenderModals.openQuests(app, "side")));
    document.getElementById("btn-lv-break")?.addEventListener("click", () => BMYL.RenderModals.openTrial(app, gateTrialKey));
    document.getElementById("btn-open-log-history")?.addEventListener("click", () => BMYL.RenderModals.openChronicle(app));
    document.getElementById("btn-quest-boss")?.addEventListener("click", () => app.startPresetCombat(chObj.boss, { isChapterBoss: true }));
    document.getElementById("btn-quest-trial")?.addEventListener("click", () => BMYL.RenderModals.openTrial(app, chObj.trialKey));
    document.getElementById("btn-quest-hidden")?.addEventListener("click", () => app.startPresetCombat(chObj.hiddenBoss, { isHiddenBoss: true }));
    document.getElementById("btn-quest-ending")?.addEventListener("click", () => BMYL.RenderModals.openEndingChoice(app));
    document.getElementById("btn-quest-replay")?.addEventListener("click", () => BMYL.RenderModals.openReplayMenu(app));
    document.getElementById("btn-quest-pact")?.addEventListener("click", () => BMYL.RenderModals.openPactChoice(app));
    document.getElementById("btn-quest-xiaoman")?.addEventListener("click", () => BMYL.RenderModals.openXiaomanChoice(app));
    document.getElementById("btn-quest-huafan")?.addEventListener("click", () => BMYL.RenderModals.openHuafanModal(app));
    document.getElementById("btn-quest-next")?.addEventListener("click", () => {
      const res = BMYL.Turn.advanceChapter(s);
      if (res.ok) {
        if (res.playScene) {
          BMYL.RenderStory.play(app, res.playScene, () => app.toast(`进入第${s.chapter}章！`, "good"));
        } else {
          app.toast(`进入第${s.chapter}章！`, "good");
          app.renderAll();
        }
      }
    });
    document.getElementById("btn-sb-trial")?.addEventListener("click", () => {
      const tk = BMYL.Constants.TRIAL_GATES[s.level];
      if (tk) BMYL.RenderModals.openTrial(app, tk);
    });
    document.getElementById("btn-sb-explore")?.addEventListener("click", () => app.startCombat(BMYL.Enemies.makeExploreEncounter(loc, s.level), {}));
    document.getElementById("btn-sb-chr")?.addEventListener("click", () => BMYL.RenderModals.openChronicle(app));
  },

  // 2. 八封百炼炉台（炼丹 / 药圃 / 炉铸 / 炉解 / 温炉）
  furnace(app) {
    const s = app.state;
    const host = document.getElementById("view-furnace");
    const fTier = BMYL.Constants.FURNACE_TIERS.find(t => t.key === s.furnace.tierKey) || BMYL.Constants.FURNACE_TIERS[0];
    const tab = app.furnaceTab || "dan";

    const sealNodes = BMYL.Constants.EIGHT_SEALS.map((sl, i) => {
      const angle = (i * 45 - 90) * Math.PI / 180;
      const r = 98;
      const size = 270;
      const left = size / 2 + Math.cos(angle) * r - 22;
      const top = size / 2 + Math.sin(angle) * r - 22;
      const unlocked = s.furnace.seals.includes(sl.key);
      return `<button class="seal-node ${unlocked ? "unlocked" : ""}" style="left:${left}px;top:${top}px;" data-seal-info="${sl.key}"><strong>${sl.char}</strong><small>${unlocked ? "启" : "封"}</small></button>`;
    }).join("");

    const renderMasteryStrip = (mKey) => {
      const def = (BMYL.Constants.SKILL_MASTERY_DEFS || []).find(d => d.key === mKey);
      if (!def) return "";
      const r = BMYL.Constants.getMasteryRank((s.mastery && s.mastery[mKey]) || 0);
      return `<div class="cycle-ribbon" style="display:flex;align-items:center;gap:10px;border-color:rgba(230,179,85,0.42);">
        <strong style="color:var(--gold-bright);white-space:nowrap;">${def.name}熟练 · ${r.name}</strong>
        <div style="flex:1;height:7px;border-radius:99px;background:rgba(0,0,0,0.5);overflow:hidden;border:1px solid rgba(230,179,85,0.35);">
          <div style="width:${r.pct}%;height:100%;background:linear-gradient(90deg,#3ec9a7,#ffd97d);transition:width .3s;"></div>
        </div>
        <span style="font-size:11.5px;white-space:nowrap;color:var(--jade-bright);">${r.xp}${r.isMax ? "·宗师满" : `/${r.nextXp}`}｜${def.bonusDesc}+${r.bonusPct}%</span>
      </div>`;
    };

    let bodyHtml = "";
    if (tab === "dan") {
      const unlocked = s.unlockedRecipes || ["DAN-001", "DAN-002"];
      const allPills = Object.values(BMYL.Catalog.items).filter(it => it.cat === "pill" && it.recipe);
      const pills = allPills.filter(p => unlocked.includes(p.id) || (p.breakthrough && p.tier <= fTier.maxPillTier));
      const cores = ["CORE-10", "CORE-100", "CORE-1000", "CORE-10000"].filter(cid => (s.items[cid] || 0) > 0);
      const selCore = app.selectedCoreId && (s.items[app.selectedCoreId] || 0) > 0 ? app.selectedCoreId : "";
      bodyHtml = `
        ${renderMasteryStrip("alchemy")}
        <div class="cycle-ribbon">已悟丹方 <strong>${pills.length}/${allPills.length}</strong>（去【云梦坊市·玉简坊】参悟更多！）｜≤ ${fTier.maxPillTier} 转成丹100%</div>
        <div class="filter-pills" style="margin-bottom:6px;">
          <button class="filter-pill ${!selCore ? "active" : ""}" data-pick-core="">不用内丹</button>
          ${cores.map(cid => {
            const ci = BMYL.Catalog.items[cid];
            return `<button class="filter-pill ${selCore === cid ? "active" : ""}" data-pick-core="${cid}">${ci.name}×${s.items[cid]}</button>`;
          }).join("")}
        </div>
        <div class="card-grid-2">
          ${pills.map(p => {
            const recStr = Object.entries(p.recipe).map(([id, q]) => `${BMYL.Catalog.items[id].name}×${q}(${s.items[id] || 0})`).join(" ");
            const over = p.tier > fTier.maxPillTier;
            return `<div class="craft-card">
              <strong>${p.name} <span class="tag-pill ${over ? "red" : "gold"}">${p.tier}转</span></strong>
              <small>${p.desc}</small>
              <small style="color:var(--jade-bright);">${recStr}</small>
              <div class="craft-foot">
                <small>余 ${s.items[p.id] || 0}</small>
                <button class="jade-btn sm primary" data-brew="${p.id}" ${over ? "disabled" : ""}>炼制</button>
              </div>
            </div>`;
          }).join("")}
        </div>`;
    } else if (tab === "garden") {
      const unlockedN = s.gardenUnlocked || 2;
      const ashList = ["HUI-01", "HUI-02", "HUI-03", "HUI-04", "HUI-05"].filter(id => (s.items[id] || 0) > 0);
      const selAsh = app.selectedAshId && (s.items[app.selectedAshId] || 0) > 0 ? app.selectedAshId : "HUI-01";
      const curName = BMYL.Constants.getCurrencyName(s.level);
      bodyHtml = `
        ${renderMasteryStrip("garden")}
        <div class="cycle-ribbon" style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
          <span>多槽药圃 <strong>${unlockedN}/12 垄</strong>｜成熟留地可继续攒<strong>年份(10/100/1000年倍增!)</strong></span>
          ${unlockedN < 12 ? `<button class="jade-btn sm primary" id="btn-expand-garden">扩建(${20 * unlockedN}${curName})</button>` : ""}
        </div>
        <div class="filter-pills" style="margin-bottom:6px;">
          ${ashList.length ? ashList.map(id => {
            const ai = BMYL.Catalog.items[id];
            return `<button class="filter-pill ${selAsh === id ? "active" : ""}" data-pick-ash="${id}">${ai.name.replace("太清炉灰·","")}×${s.items[id]}</button>`;
          }).join("") : `<small style="color:var(--text-dim);">暂无炉灰，炼丹/温炉/炉解可得五性太清炉灰</small>`}
        </div>
        <div class="card-grid-2" style="max-height:260px;overflow-y:auto;">
          ${s.garden.slice(0, unlockedN).map((plot, idx) => {
            const preset = plot.cropId ? BMYL.Constants.GARDEN_CROPS.find(c => c.id === plot.cropId) : null;
            const catItem = plot.cropId ? BMYL.Catalog.items[plot.cropId] : null;
            const crop = preset || (catItem ? { id: plot.cropId, name: catItem.name } : null);
            const maxTier = BMYL.Constants.getMaxTierForLevel(s.level);
            const availCrops = BMYL.Constants.GARDEN_CROPS.filter(c => {
              const it = BMYL.Catalog.items[c.id];
              return (s.items[c.id] || 0) > 0 || !it || (it.tier || 1) <= maxTier;
            });
            const yrs = Math.floor(plot.years || 0);
            return `<div class="craft-card">
              <strong>第 ${idx + 1} 垄 ${crop ? `<span class="tag-pill jade">${crop.name}</span>` : ""} ${yrs >= 1 ? `<span class="tag-pill gold">${yrs}年</span>` : ""}</strong>
              ${!crop
                ? `<small>空置中。选择作物播下：</small>
                   <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px;">
                     ${availCrops.map(c => `<button class="jade-btn sm" data-plant="${idx}:${c.id}" ${(s.items[c.id] || 0) < 1 ? "disabled" : ""}>${c.name}</button>`).join("")}
                   </div>`
                : plot.dead
                  ? `<small style="color:var(--cinnabar-bright);">过燥烧根已枯死！</small><button class="jade-btn sm" data-clear-plot="${idx}">铲除重播</button>`
                  : `<small>${plot.daysLeft > 0 ? `还需 ${plot.daysLeft} 天` : `已成熟（攒年份中：${yrs}年）`}｜ 撒灰 ${plot.ashCount}/2 次</small>
                     <div class="craft-foot">
                       <button class="jade-btn sm" data-fert="${idx}" ${(s.items[selAsh] || 0) < 1 ? "disabled" : ""}>施灰</button>
                       <button class="jade-btn sm primary" data-harv="${idx}" ${plot.daysLeft > 0 ? "disabled" : ""}>收获</button>
                     </div>`}
            </div>`;
          }).join("")}
        </div>`;
    } else if (tab === "forge") {
      const curName = BMYL.Constants.getCurrencyName(s.level);
      const maxTier = BMYL.Constants.getMaxTierForLevel(s.level);
      const shownForge = BMYL.Constants.FORGE_RECIPES.filter(r => s.forgedItems.includes(r.id) || BMYL.Constants.getForgeRank(r.tier) <= maxTier + 1);
      const hidForge = BMYL.Constants.FORGE_RECIPES.length - shownForge.length;
      bodyHtml = `
        ${renderMasteryStrip("forge")}
        <div class="cycle-ribbon">炉铸炼器：耗道源+${curName}+灵材，永驻强化体魄四维！${hidForge > 0 ? `（尚有 ${hidForge} 件高阶器方待晋升后解锁）` : ""}</div>
        <div class="card-grid-2">
          ${shownForge.map(r => {
            const done = s.forgedItems.includes(r.id);
            const matName = (BMYL.Catalog.items[r.mat] || {}).name || r.mat;
            return `<div class="craft-card">
              <strong>${r.name} <span class="tag-pill gold">${r.tier}</span></strong>
              <small>${r.desc}</small>
              <small style="color:var(--qi-bright);">道源${r.ess} · ${curName}${r.stones} · ${matName}×${r.matQty}</small>
              <div class="craft-foot">
                <small>${done ? "已铸成" : "未铸"}</small>
                <button class="jade-btn sm primary" data-forge="${r.id}" ${done ? "disabled" : ""}>${done ? "已成" : "炉铸"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>`;
    } else if (tab === "talisman") {
      const unlocked = s.unlockedRecipes || ["FU-001"];
      const allFu = Object.values(BMYL.Catalog.items).filter(it => it.cat === "talisman" && it.recipe);
      const fus = allFu.filter(f => unlocked.includes(f.id));
      bodyHtml = `
        ${renderMasteryStrip("talisman")}
        <div class="cycle-ribbon">已悟符方 <strong>${fus.length}/${allFu.length}</strong>｜制符锻炼神念，多余可去坊市/拍卖变现！</div>
        <div class="card-grid-2">
          ${fus.map(f => {
            const recStr = Object.entries(f.recipe).map(([id, q]) => `${(BMYL.Catalog.items[id] || {}).name || id}×${q}(${s.items[id] || 0})`).join(" ");
            return `<div class="craft-card">
              <strong>${f.name} <span class="tag-pill cyan">${f.tier || 1}阶 · ${f.grade || "下~极品"}</span></strong>
              <small>${(f.desc || "").slice(0, 48)}</small>
              <small style="color:var(--jade-bright);">${recStr}</small>
              <div class="craft-foot">
                <small>余 ${s.items[f.id] || 0}</small>
                <button class="jade-btn sm primary" data-craft-fu="${f.id}">绘符</button>
              </div>
            </div>`;
          }).join("")}
        </div>`;
    } else if (tab === "formation") {
      const unlocked = s.unlockedRecipes || ["ZH-01"];
      const allZh = BMYL.Catalog.FORMATIONS || [];
      const curName = BMYL.Constants.getCurrencyName(s.level);
      const list = allZh.filter(z => unlocked.includes(z.id));
      bodyHtml = `
        ${renderMasteryStrip("formation")}
        <div class="cycle-ribbon">已悟阵图 <strong>${list.length}/${allZh.length}</strong>｜已布大阵 <strong>${(s.activeFormations || []).length}</strong> 座（永久加修速与炉壁上限！）</div>
        <div class="card-grid-2">
          ${list.map(z => {
            const done = (s.activeFormations || []).includes(z.id);
            const mName = (BMYL.Catalog.items[z.costMat] || {}).name || z.costMat;
            return `<div class="craft-card">
              <strong>${z.name} <span class="tag-pill gold">${z.tier}阶阵</span></strong>
              <small>修速+${Math.round((z.cultBonus || 0.05) * 100)}% · 炉壁+${z.wallBonus || 10}</small>
              <small style="color:var(--qi-bright);">${z.costStones}${curName} · ${mName}×${z.costMatQty}</small>
              <div class="craft-foot">
                <small>${done ? "运行中" : "未布"}</small>
                <button class="jade-btn sm primary" data-deploy-zh="${z.id}" ${done ? "disabled" : ""}>${done ? "已布" : "布阵"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>`;
    } else if (tab === "flames") {
      const stage = BMYL.Constants.EVOLVE_STAGES.slice().reverse().find(st => (s.fusedFlames || []).length >= st.minFlames) || BMYL.Constants.EVOLVE_STAGES[0];
      bodyHtml = `
        <div class="cycle-ribbon">主修功法：<strong>${stage.grade} · ${stage.name}</strong>（转化率 ${stage.conv}×）｜已融 ${(s.fusedFlames || []).length} 道火</div>
        <div class="card-grid-2">
          ${BMYL.Catalog.FLAMES.filter(f => f.id !== "HY-12").map(f => {
            const owned = s.flames.includes(f.id);
            const fused = (s.fusedFlames || []).includes(f.id);
            const revealed = owned || s.chapter >= (f.ch - 1);
            return `<div class="craft-card" style="opacity:${owned ? 1 : 0.48};">
              <strong>${revealed ? f.name : "🔒 未现世异火"} <span class="tag-pill ember">${revealed ? f.kind : "机缘未至"}</span></strong>
              <small>${revealed ? `${f.spiritName ? `化形：${f.spiritName} · ` : ""}${f.desc}` : "随游历三界与主线推进逐步显露真名。"}</small>
              <div class="craft-foot">
                <small>${fused ? "已融主修" : owned ? "已收服" : revealed ? `Ch${f.ch}线索` : "未解锁"}</small>
                <button class="jade-btn sm primary" data-fuse-flame="${f.id}" ${(!owned || fused) ? "disabled" : ""}>${fused ? "已融" : "融火进化"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>`;
    } else if (tab === "recast") {
      const rc = s.furnace.recast || {};
      const rcInfo = rc.itemId ? BMYL.Catalog.items[rc.itemId] : null;
      const elig = Object.entries(s.items).filter(([id, q]) => q > 0 && BMYL.Catalog.items[id] && (/^DAN-/.test(id) || BMYL.Catalog.items[id].cat === "pill") && (BMYL.Catalog.items[id].tier || 1) <= 4);
      bodyHtml = `
        <div class="cycle-ribbon">炉影淬丹（v2.3 纯粹淬丹）：<strong>仅限丹药</strong>！<strong>1→1 去毒升品（无倍化）</strong>· 附赠药渣灰×1 · 已烙<strong>炉影印</strong>者禁二次强化。</div>
        ${rc.itemId ? `
          <div class="item-card-row" style="border-color:var(--gold-bright);">
            <div><strong>正在淬丹：【${rcInfo ? rcInfo.name : rc.itemId}】 → ×1 极品（无倍化）</strong><small>还需 ${rc.daysLeft} 天（总 ${rc.totalDays} 天）· 出炉附赠药渣灰×1 · 期间占炉不可入炉中界</small></div>
            <span class="tag-pill gold">淬丹中</span>
          </div>` : ""}
        ${elig.map(([id, q]) => {
          const info = BMYL.Catalog.items[id];
          const rule = BMYL.Constants.RECAST_RULES[Math.min(4, info.tier || 1)] || BMYL.Constants.RECAST_RULES[1];
          const marked = s.recastMarks && s.recastMarks[id];
          return `<div class="item-card-row" style="opacity:${marked ? 0.55 : 1};">
            <div><strong>${info.name} <span class="tag-pill">${info.tier || 1}品 · ×${q}</span>${marked ? ` <span class="tag-pill purple">已烙炉影印</span>` : ""}</strong><small>耗 ${rule.days}天 / 炉壁-${rule.wallCost}${rule.soulCost ? ` / 老君魂-${rule.soulCost}` : ""} → ×1无瑕极品（无倍化）+ 药渣灰×1</small></div>
            <button class="jade-btn sm primary" data-recast="${id}" ${(marked || !!rc.itemId) ? "disabled" : ""}>${marked ? "已印" : "淬丹"}</button>
          </div>`;
        }).join("") || `<p style="color:var(--text-dim);">暂无可淬丹的丹药。活草无法入炉直接倍化，请炉解为药渣灰后入墙角药圃培育！</p>`}`;
    } else if (tab === "laojun") {
      const lj = s.laojun || { awake: false, soul: 0, soulMax: 100, sleeping: true, fedCount: 0, loreStage: 0 };
      const pills = Object.entries(s.items).filter(([id, q]) => q > 0 && BMYL.Catalog.items[id] && (/^DAN-/.test(id) || BMYL.Catalog.items[id].cat === "pill"));
      const lores = BMYL.Constants.LAOJUN_LORE_STAGES || [];
      bodyHtml = `
        <div class="cycle-ribbon" style="border-color:rgba(255,217,130,0.45);">
          太上老君：<strong>${!lj.awake ? "封印未醒（第1章激活）" : lj.sleeping ? "虚弱沉睡（投丹唤醒）" : `残魂 ${lj.soul}/${lj.soulMax || 100}`}</strong> ｜ 已供丹 <strong>${lj.fedCount || 0}</strong> 次 ｜ 已揭秘辛 <strong>${lj.loreStage || 0}/5</strong> 阶
        </div>
        <strong style="color:var(--gold-bright);font-size:12.5px;display:block;margin:6px 0 4px;">◈ 投丹养魂（仅收丹药，定期供养师尊并随境界解锁秘辛）</strong>
        ${lj.awake ? (pills.length ? pills.map(([id, q]) => {
          const info = BMYL.Catalog.items[id];
          const soulGain = Math.min(35, 10 + (info.tier || 1) * 6);
          return `<div class="item-card-row">
            <div><strong>${info.name} <span class="tag-pill">${info.tier || 1}品 · ×${q}</span></strong><small>投喂师尊吸收药韵：老君魂力 +${soulGain} · 供丹次数 +1</small></div>
            <button class="jade-btn sm primary" data-feed-lj="${id}">投丹</button>
          </div>`;
        }).join("") : `<p style="color:var(--text-dim);">储物袋暂无丹药可投喂，先炼几枚丹药吧。</p>`) : `<p style="color:var(--text-dim);">完成第1章《坠崖拾炉与偷丹激活》唤醒老君后开启养魂。</p>`}
        <strong style="color:var(--gold-bright);font-size:12.5px;display:block;margin:10px 0 4px;">◈ 天庭秘辛（五阶剥洋葱 · 随修为与供丹逐步道破）</strong>
        ${lores.map(st => {
          const unlocked = (lj.loreStage || 0) >= st.stage;
          return `<div class="item-card-row" style="opacity:${unlocked ? 1 : 0.48};">
            <div><strong>${unlocked ? st.title : `🔒 第${st.stage}阶秘辛（未到时机）`}</strong><small>${unlocked ? "已揭示，点击右侧回看师尊原话" : `需达 Lv${st.minLv} 且累计投丹 ≥${st.minFed} 次，师尊方可透底`}</small></div>
            <button class="jade-btn sm" data-view-lore="${st.stage}" ${unlocked ? "" : "disabled"}>${unlocked ? "回看" : "封口"}</button>
          </div>`;
        }).join("")}`;
    } else if (tab === "salvage") {
      const list = Object.entries(s.items).filter(([, q]) => q > 0).map(([id, q]) => ({ info: BMYL.Catalog.items[id], q })).filter(x => x.info && x.info.cat !== "ash");
      bodyHtml = list.length ? list.map(({ info, q }) => `
        <div class="item-card-row">
          <div><strong>${info.name} <span class="tag-pill">×${q}</span></strong><small>当量 ${info.eq} → 预计道源 ~${Math.max(1, Math.round(info.eq * 0.78))}</small></div>
          <button class="jade-btn sm" data-salvage="${info.id}">炉解</button>
        </div>`).join("") : `<p style="color:var(--text-dim);">暂无可炉解之物。</p>`;
    } else {
      const curName = BMYL.Constants.getCurrencyName(s.level);
      bodyHtml = `
        <div class="item-card-row">
          <div><strong>温炉修壁（${s.furnace.wall}/${fTier.maxWall}）</strong><small>耗粗灵铁×2+${curName}×1 → 耐久+${fTier.warmGain}</small></div>
          <button class="jade-btn sm primary" id="btn-do-warm">温炉</button>
        </div>
        ${BMYL.Story.SEAL_PAGES.map(p => {
          const has = s.furnace.pages.includes(p.page);
          return `<div class="item-card-row" style="opacity:${has ? 1 : 0.45};"><div><strong>${has ? p.title : `八封残页·${p.page}（未得）`}</strong><small>${has ? p.text : `第${p.ch}章线索获取`}</small></div></div>`;
        }).join("")}`;
    }

    host.innerHTML = `
      <div class="furnace-layout">
        <div class="furnace-chamber">
          <div style="font-family:var(--font-title);font-size:17px;color:var(--gold-bright);letter-spacing:2px;">太清八卦炉 · ${fTier.name}</div>
          <div class="seal-ring-wrap">${sealNodes}<div class="furnace-center-svg">${BMYL.Icons.furnace(152, true)}</div></div>
          <div class="furnace-meters">
            <div class="meter-card"><small>炉壁耐久</small><strong>${s.furnace.wall}/${fTier.maxWall}</strong></div>
            <div class="meter-card"><small>老君魂力</small><strong>${s.laojun && s.laojun.awake ? (s.laojun.sleeping ? "沉睡" : `${s.laojun.soul}/100`) : "封印中"}</strong></div>
            <div class="meter-card"><small>太清炉灰</small><strong>${s.items["HUI-01"] || 0}</strong></div>
          </div>
          <button class="jade-btn sm ${s.furnace.insideWorld ? "jade" : ""}" id="btn-toggle-inside" style="margin-top:6px;">
            ${s.furnace.insideWorld ? "走出炉中界（当前避祸中）" : "遁入炉中界避祸（财露-8/10天）"}
          </button>
        </div>
        <div class="furnace-panel">
          <div class="panel-tabs">
            <button class="panel-tab ${tab === "dan" ? "active" : ""}" data-ftab="dan">炼丹</button>
            <button class="panel-tab ${tab === "talisman" ? "active" : ""}" data-ftab="talisman">制符</button>
            <button class="panel-tab ${tab === "formation" ? "active" : ""}" data-ftab="formation">布阵</button>
            <button class="panel-tab ${tab === "flames" ? "active" : ""}" data-ftab="flames">异火</button>
            <button class="panel-tab ${tab === "recast" ? "active" : ""}" data-ftab="recast">淬丹</button>
            <button class="panel-tab ${tab === "laojun" ? "active" : ""}" data-ftab="laojun">养魂</button>
            <button class="panel-tab ${tab === "garden" ? "active" : ""}" data-ftab="garden">药圃</button>
            <button class="panel-tab ${tab === "forge" ? "active" : ""}" data-ftab="forge">炉铸</button>
            <button class="panel-tab ${tab === "salvage" ? "active" : ""}" data-ftab="salvage">炉解</button>
            <button class="panel-tab ${tab === "pages" ? "active" : ""}" data-ftab="pages">残页</button>
          </div>
          <div class="panel-body">${bodyHtml}</div>
        </div>
      </div>`;

    host.querySelectorAll("[data-ftab]").forEach(b => b.addEventListener("click", () => { app.furnaceTab = b.dataset.ftab; BMYL.Audio.click(); BMYL.RenderScenes.furnace(app); }));
    host.querySelectorAll("[data-seal-info]").forEach(b => b.addEventListener("click", () => {
      const sl = BMYL.Constants.EIGHT_SEALS.find(x => x.key === b.dataset.sealInfo);
      if (sl) BMYL.RenderModals.openSimpleScroll(app, sl.name, `${s.furnace.seals.includes(sl.key) ? "已开启" : `封印中（第${sl.unlockCh}章）`}\n\n${sl.desc}`);
    }));
    host.querySelectorAll("[data-pick-core]").forEach(b => b.addEventListener("click", () => {
      app.selectedCoreId = b.dataset.pickCore || "";
      BMYL.RenderScenes.furnace(app);
    }));
    host.querySelectorAll("[data-craft-fu]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.craftTalisman(s, b.dataset.craftFu);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    }));
    host.querySelectorAll("[data-deploy-zh]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.deployFormation(s, b.dataset.deployZh);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    }));
    host.querySelectorAll("[data-fuse-flame]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.fuseFlameIntoTech(s, b.dataset.fuseFlame);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    }));
    host.querySelectorAll("[data-brew]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.brewPill(s, b.dataset.brew, app.selectedCoreId || null);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
      if (res.thunder) BMYL.RenderModals.openPillThunder(app, res.thunder);
    }));
    host.querySelectorAll("[data-plant]").forEach(b => b.addEventListener("click", () => {
      const [idx, cid] = b.dataset.plant.split(":");
      const res = BMYL.Turn.plantCrop(s, +idx, cid);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    }));
    document.getElementById("btn-expand-garden")?.addEventListener("click", () => {
      const res = BMYL.Turn.unlockGardenPlot(s);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    });
    host.querySelectorAll("[data-pick-ash]").forEach(b => b.addEventListener("click", () => {
      app.selectedAshId = b.dataset.pickAsh; BMYL.RenderScenes.furnace(app);
    }));
    host.querySelectorAll("[data-fert]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.fertilizePlot(s, +b.dataset.fert, app.selectedAshId || "HUI-01");
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    }));
    host.querySelectorAll("[data-harv]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.harvestPlot(s, +b.dataset.harv);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    }));
    host.querySelectorAll("[data-clear-plot]").forEach(b => b.addEventListener("click", () => {
      const p = s.garden[+b.dataset.clearPlot]; p.cropId = null; p.dead = false; p.ashCount = 0; BMYL.RenderScenes.furnace(app);
    }));
    host.querySelectorAll("[data-forge]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.forgeItem(s, b.dataset.forge);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    }));
    host.querySelectorAll("[data-recast]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.startRecast(s, b.dataset.recast);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    }));
    host.querySelectorAll("[data-feed-lj]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.feedLaojun(s, b.dataset.feedLj);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
      if (res.newLore) BMYL.RenderModals.openSimpleScroll(app, res.newLore.title, res.newLore.text);
    }));
    host.querySelectorAll("[data-view-lore]").forEach(b => b.addEventListener("click", () => {
      const st = (BMYL.Constants.LAOJUN_LORE_STAGES || []).find(x => x.stage === +b.dataset.viewLore);
      if (st) BMYL.RenderModals.openSimpleScroll(app, st.title, st.text);
    }));
    document.getElementById("btn-toggle-inside")?.addEventListener("click", () => {
      const res = BMYL.Turn.toggleInsideWorld(s);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    });
    host.querySelectorAll("[data-salvage]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.salvageItem(s, b.dataset.salvage);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    }));
    document.getElementById("btn-do-warm")?.addEventListener("click", () => {
      const res = BMYL.Turn.warmFurnace(s);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    });
  },

  estate(app) {
    const s = app.state;
    const host = document.getElementById("view-estate");
    const curName = BMYL.Constants.getCurrencyName(s.level);
    const sectInfo = BMYL.Constants.SECT_TIERS.find(t => t.key === s.sect.tierKey) || BMYL.Constants.SECT_TIERS[0];
    host.innerHTML = `
      <div class="estate-layout">
        <div class="tianheng-bar">
          <div class="th-metric ${s.estate.veinHealth < 60 ? "warn" : ""}"><small>地脉健康</small><strong>${s.estate.veinHealth}%</strong></div>
          <div class="th-metric"><small>储备结余</small><strong>+${s.estate.lastNet}/10天</strong></div>
          <div class="th-metric ${s.estate.turbidity >= 15 ? "warn" : ""}"><small>浊气与蚀</small><strong>${s.estate.turbidity}/20</strong></div>
          <div class="th-metric"><small>灵田田力</small><strong>${s.estate.fieldFert}/3</strong></div>
          <div class="th-metric"><small>炉壁耐久</small><strong>${s.furnace.wall}/${s.furnace.wallMax}</strong></div>
          <div class="th-metric"><small>宗门/香火</small><strong>${sectInfo.name} · ${BMYL.Math.getIncenseMul(s)}×</strong></div>
        </div>
        ${s.sect.unlocked ? `<div class="item-card-row" style="margin-bottom:8px;">
          <div><strong>护山祭灵 ${s.sect.spiritLv || 1} 阶 · 香火愿力 ${s.sect.incense || 0} · 职位【${s.sect.role || "杂役"}】</strong><small>耗太清炉灰×2 + ${curName}×${15 * (s.sect.spiritLv || 1)} 供奉祭灵；香火达标可晋升宗门职位提高分成！</small></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="jade-btn sm" id="btn-recruit-disc">招收弟子(18)</button>
            <button class="jade-btn sm" id="btn-promote-role">晋升职位</button>
            <button class="jade-btn sm primary" id="btn-nurture-spirit">供奉祭灵</button>
          </div>
        </div>
        ${(s.disciples || []).length ? `<div class="card-grid-2" style="margin-bottom:8px;">
          ${s.disciples.map(d => {
            const vMatch = BMYL.Constants.SECRET_VALLEYS.find(v => d.lv >= v.minLv && d.lv <= v.maxLv);
            return `<div class="craft-card">
              <strong>${d.name} <span class="tag-pill gold">Lv${d.lv}</span> <span class="tag-pill jade">忠${d.loyalty}</span></strong>
              <small>${d.root} · 月俸 ${d.stipend} · ${d.dispatch ? `历练中(剩${d.dispatch.daysLeft}天)` : `当前：${(BMYL.Constants.DISCIPLE_ROLES.find(r => r.key === d.role) || {}).name || d.role}`}</small>
              <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px;">
                ${!d.dispatch ? BMYL.Constants.DISCIPLE_ROLES.map(r => `<button class="jade-btn sm ${d.role === r.key ? "primary" : ""}" data-drole="${d.id}:${r.key}">${r.name}</button>`).join("") : ""}
                ${!d.dispatch && vMatch ? `<button class="jade-btn sm jade" data-ddisp="${d.id}:${vMatch.id}">派${vMatch.name.slice(0,2)}</button>` : ""}
              </div>
            </div>`;
          }).join("")}
        </div>` : `<div class="cycle-ribbon" style="margin-bottom:8px;">暂无具名弟子。点击「招收弟子」可安排采药/司丹/守山，或派去限级秘境谷 30 天历练带回兽核！</div>`}` : ""}
        <div class="facility-grid">
          ${BMYL.Constants.FACILITIES.map(f => {
            const lv = s.estate.facilities[f.key] || 0;
            const unlocked = s.estate.unlocked || s.chapter >= f.unlockCh;
            const cost = f.costBase * (lv + 1);
            return `<div class="facility-card ${unlocked ? "" : "locked"}">
              <div class="fac-head"><strong>${f.name}</strong><span class="tag-pill gold">${"★".repeat(lv)}${"☆".repeat(f.maxLv - lv)}</span></div>
              <p class="fac-desc">${f.desc}</p>
              <div class="fac-footer">
                <small style="color:var(--text-dim);">${unlocked ? (lv >= f.maxLv ? "已满级" : `${cost}${curName}`) : `Ch${f.unlockCh}开启`}</small>
                ${unlocked && lv < f.maxLv ? `<button class="jade-btn sm" data-upfac="${f.key}" ${s.stones < cost ? "disabled" : ""}>升级</button>` : ""}
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>`;
    document.getElementById("btn-recruit-disc")?.addEventListener("click", () => {
      const res = BMYL.Turn.recruitDisciple(s);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    });
    host.querySelectorAll("[data-drole]").forEach(b => b.addEventListener("click", () => {
      const [id, role] = b.dataset.drole.split(":");
      const res = BMYL.Turn.setDiscipleRole(s, id, role);
      app.toast(res.msg, res.ok ? "good" : "bad"); BMYL.RenderScenes.estate(app);
    }));
    host.querySelectorAll("[data-ddisp]").forEach(b => b.addEventListener("click", () => {
      const [id, vid] = b.dataset.ddisp.split(":");
      const res = BMYL.Turn.dispatchDisciple(s, id, vid);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    }));
    document.getElementById("btn-promote-role")?.addEventListener("click", () => {
      const res = BMYL.Turn.promoteSectRole(s);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    });
    document.getElementById("btn-nurture-spirit")?.addEventListener("click", () => {
      const res = BMYL.Turn.nurtureSectSpirit(s);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    });
    host.querySelectorAll("[data-upfac]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.upgradeFacility(s, b.dataset.upfac);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    }));
  },

  map(app) {
    const s = app.state;
    const host = document.getElementById("view-map");
    const pOrder = BMYL.Constants.getWorldOrder(BMYL.Constants.getWorldForLevel(s.level));
    const locs = BMYL.Constants.LOCATIONS;
    const selLoc = locs.find(l => l.id === (app.selectedMapLoc || s.location)) || locs[0];
    const selKnown = s.mode === "sandbox" || BMYL.Constants.getWorldOrder(selLoc.realm) <= pOrder || s.chapter >= selLoc.unlockCh - 1;
    const visibleLocs = locs.filter(l => s.mode === "sandbox" || BMYL.Constants.getWorldOrder(l.realm) <= pOrder || s.chapter >= l.unlockCh - 1);
    const lines = visibleLocs.slice(0, -1).map((l, i) => `<line x1="${l.x}%" y1="${l.y}%" x2="${visibleLocs[i + 1].x}%" y2="${visibleLocs[i + 1].y}%" stroke="rgba(230,179,85,0.28)" stroke-width="1.5" stroke-dasharray="4 4"/>`).join("");
    host.innerHTML = `
      <div class="map-canvas-box">
        <svg class="map-lines-svg">${lines}</svg>
        ${locs.map(l => {
          const unlocked = s.mode === "sandbox" || (s.chapter >= l.unlockCh && BMYL.Constants.getWorldOrder(l.realm) <= pOrder);
          const known = s.mode === "sandbox" || BMYL.Constants.getWorldOrder(l.realm) <= pOrder || s.chapter >= l.unlockCh - 1;
          return `<div class="map-node ${l.id === s.location ? "current" : ""} ${!unlocked ? "locked" : ""}" style="left:${l.x}%;top:${l.y}%;${known ? "" : "opacity:0.28;"}" data-loc="${l.id}">
            <strong>${known ? l.name : "🔒 未知界域"}</strong><small>${known ? `${l.realm} · 灵机${l.qi}×` : "未踏入"}</small>
          </div>`;
        }).join("")}
      </div>
      <div class="map-detail-bar">
        <div><strong style="font-family:var(--font-title);color:var(--gold-bright);">${selKnown ? `${selLoc.realm} · ${selLoc.name}` : "🔒 未知界域"}</strong><div style="font-size:11px;color:var(--text-sub);">${selKnown ? selLoc.desc : "修为与剧情尚未踏足此界，飞升或推进主线后逐步显露！"}</div></div>
        ${selLoc.id !== s.location ? `<button class="jade-btn primary sm" id="btn-travel-loc" ${(s.mode === "canon" && (s.chapter < selLoc.unlockCh || BMYL.Constants.getWorldOrder(selLoc.realm) > pOrder)) ? "disabled" : ""}>赶路前往（10天）</button>` : `<span class="tag-pill jade">当前所在</span>`}
      </div>`;
    host.querySelectorAll("[data-loc]").forEach(el => el.addEventListener("click", () => { app.selectedMapLoc = el.dataset.loc; BMYL.RenderScenes.map(app); }));
    document.getElementById("btn-travel-loc")?.addEventListener("click", () => {
      if (s.mode === "canon" && (s.chapter < selLoc.unlockCh || BMYL.Constants.getWorldOrder(selLoc.realm) > pOrder)) {
        app.toast("界域未通，暂不可前往！", "bad"); return;
      }
      s.location = selLoc.id; BMYL.Turn.advanceDays(s, 10, false);
      app.toast(`抵达 ${selLoc.name}`, "good"); app.renderAll();
    });
  },

  party(app) {
    const s = app.state;
    const host = document.getElementById("view-party");
    host.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div class="tianheng-bar" style="grid-template-columns:repeat(5,1fr);">
          <div class="th-metric"><small>道心·护</small><strong>${s.daoHeart.护.toFixed(1)}</strong></div>
          <div class="th-metric"><small>道心·问</small><strong>${s.daoHeart.问.toFixed(1)}</strong></div>
          <div class="th-metric"><small>道心·容</small><strong>${s.daoHeart.容.toFixed(1)}</strong></div>
          <div class="th-metric"><small>功德</small><strong>${s.karma.merit.toFixed(1)}</strong></div>
          <div class="th-metric"><small>业力</small><strong>${s.karma.debt.toFixed(1)}</strong></div>
        </div>
        <h3 style="font-family:var(--font-title);color:var(--gold-bright);">◈ 同行道侣与挚友（夜话 + 4阶段独立情缘/羁绊支线）</h3>
        <div class="party-grid">
          ${BMYL.Story.COMPANIONS.map(c => {
            const joined = s.companions.includes(c.id);
            const revealed = joined || s.chapter >= c.joinCh - 1;
            const q = (BMYL.CompanionQuests || {})[c.id];
            const stg = (s.compStage && s.compStage[c.id]) || 0;
            const nextStg = q && q.stages[stg];
            const curName = BMYL.Constants.getCurrencyName(s.level);
            if (!revealed) {
              return `<div class="party-card" style="opacity:0.42;border-style:dashed;">
                <div class="party-card-head">
                  <div class="comp-avatar">${BMYL.Icons.avatar("unknown", "#6c7a80", "?")}</div>
                  <div><strong>🔒 未结识同行者</strong><div style="font-size:10px;color:var(--text-dim);">机缘未至（第${c.joinCh}章后）</div></div>
                </div>
                <p class="fac-desc">随境界提升与游历他界逐步相逢。</p>
              </div>`;
            }
            return `<div class="party-card" style="opacity:${joined ? 1 : 0.62};">
              <div class="party-card-head">
                <div class="comp-avatar">${BMYL.Icons.avatar(c.id, c.color)}</div>
                <div><strong>${c.name} <span class="tag-pill gold">${stg}/4</span></strong><div style="font-size:10px;color:var(--text-sub);">${c.title}</div></div>
              </div>
              <p class="fac-desc">${c.desc}</p>
              ${q ? `<small style="color:var(--jade-bright);">羁绊加成：${q.perk}</small>` : ""}
              ${joined && nextStg ? `<small style="color:var(--gold-bright);">下段：${nextStg.title}（需Lv${nextStg.minLv}·${nextStg.costStones}${curName}）</small>` : joined && q ? `<small style="color:var(--jade-bright);">✓ 四阶段支线圆满（终战护道！）</small>` : ""}
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:4px;">
                <span class="tag-pill ${joined ? "jade" : ""}">${joined ? "已入队" : `Ch${c.joinCh}入队`}</span>
                ${joined ? `<button class="jade-btn sm" data-bond="${c.bondScene}">夜话</button>` : ""}
                ${joined && nextStg ? `<button class="jade-btn sm primary" data-cquest="${c.id}">推进支线</button>` : ""}
              </div>
            </div>`;
          }).join("")}
        </div>
        <h3 style="font-family:var(--font-title);color:var(--gold-bright);">◈ 四灵护道</h3>
        <div class="party-grid">
          ${BMYL.Catalog.FOUR_SPIRITS.map(sp => {
            const has = s.spirits.includes(sp.id);
            return `<div class="party-card" style="opacity:${has ? 1 : 0.42};"><strong>${has ? sp.name : "🔒 未现世古灵"}</strong><small style="color:var(--text-sub);">${has ? sp.skill : "随主线游历上域/归墟寻回"}</small></div>`;
          }).join("")}
        </div>
      </div>`;
    host.querySelectorAll("[data-bond]").forEach(b => b.addEventListener("click", () => BMYL.RenderStory.play(app, b.dataset.bond)));
    host.querySelectorAll("[data-cquest]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.advanceCompanionQuest(s, b.dataset.cquest);
      if (res.ok && res.stage) {
        BMYL.RenderModals.openSimpleScroll(app, `${(BMYL.CompanionQuests[b.dataset.cquest] || {}).name} · ${res.stage.title}`, res.stage.text);
      }
      app.toast(res.msg, res.ok ? "good" : "bad");
      app.renderAll();
    }));
  }
};
