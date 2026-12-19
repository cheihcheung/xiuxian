/* 五大主场景渲染器：洞府主舞台 / 八封炉台 / 归庐与百炉宗 / 四界舆图 / 众灵因果 */
window.BMYL = window.BMYL || {};

BMYL.RenderScenes = {
  // 1. 洞府 / 当前地点主舞台（真正游戏式场景与可点击热点摆放）
  stage(app) {
    const s = app.state;
    const host = document.getElementById("view-stage");
    const loc = BMYL.Constants.LOCATIONS.find(l => l.id === s.location) || BMYL.Constants.LOCATIONS[0];
    const chObj = BMYL.Story.CHAPTERS.find(c => c.ch === s.chapter);
    const st = BMYL.Math.calcStats(s);
    const fTier = BMYL.Constants.FURNACE_TIERS.find(t => t.key === s.furnace.tierKey) || BMYL.Constants.FURNACE_TIERS[0];

    // 状态警示签
    const alerts = [];
    if (s.furnace.wall < 50) alerts.push(`<span class="tag-pill red">炉壁裂纹 ${s.furnace.wall}/${fTier.maxWall}</span>`);
    if (s.status.pillToxin >= 1) alerts.push(`<span class="tag-pill purple">丹毒 ${s.status.pillToxin.toFixed(1)}/3</span>`);
    if (s.status.heartDemon >= 20) alerts.push(`<span class="tag-pill red">心魔 ${s.status.heartDemon}</span>`);
    if (st.loadPct >= 80) alerts.push(`<span class="tag-pill ember">${st.loadLabel} ${st.loadPct}%</span>`);
    if (s.estate.unlocked && s.estate.turbidity >= 15) alerts.push(`<span class="tag-pill purple">浊气 ${s.estate.turbidity}</span>`);
    if (!alerts.length) alerts.push(`<span class="tag-pill jade">炉火平稳 · 灵机清明</span>`);

    // 右上主线锚点卷轴
    let questHtml = "";
    if (s.mode === "canon" && chObj) {
      const needBoss = chObj.boss && !s.chapterBossCleared;
      const needTrial = chObj.trialKey && !s.chapterTrialCleared;
      const canFinish = !needBoss && !needTrial && !chObj.endingGate;
      questHtml = `
        <div class="quest-scroll">
          <div class="quest-scroll-head">
            <strong>◈ ${chObj.vol} · 第${chObj.ch}章</strong>
            <span class="tag-pill gold">Lv${chObj.lvRange[0]}–${chObj.lvRange[1]}</span>
          </div>
          <div style="font-family:var(--font-title);font-size:15px;color:var(--parchment);margin-bottom:4px;">${chObj.title}</div>
          <p class="quest-desc">${chObj.summary}</p>
          <div class="quest-req-row">
            ${chObj.boss ? `<span class="tag-pill ${s.chapterBossCleared ? "jade" : "red"}">${s.chapterBossCleared ? "✓ 强敌已破" : "● 待破强敌"}</span>` : ""}
            ${chObj.trialKey ? `<span class="tag-pill ${s.chapterTrialCleared ? "jade" : "ember"}">${s.chapterTrialCleared ? "✓ 道试已过" : "● 待渡道试"}</span>` : ""}
            ${chObj.hiddenBoss ? `<span class="tag-pill purple">隐藏源火可战</span>` : ""}
          </div>
          <div class="quest-actions">
            ${needBoss ? `<button class="jade-btn primary sm" id="btn-quest-boss">迎战强敌</button>` : ""}
            ${!needBoss && needTrial ? `<button class="jade-btn jade sm" id="btn-quest-trial">开启道试</button>` : ""}
            ${chObj.hiddenBoss ? `<button class="jade-btn sm" id="btn-quest-hidden">探隐藏源火</button>` : ""}
            ${chObj.endingGate && !needBoss ? `<button class="jade-btn primary sm" id="btn-quest-ending">终局抉择</button>` : ""}
            ${canFinish ? `<button class="jade-btn primary sm" id="btn-quest-next">推进下章</button>` : ""}
            <button class="jade-btn sm" id="btn-quest-branch">${chObj.branch === "xiaoman" && s.xiaoman === "unknown" ? "处置小满" : "阅览章节"}</button>
          </div>
        </div>`;
    } else if (s.mode === "sandbox") {
      const nextGate = [9, 15, 20, 24, 32, 38, 44, 50].find(g => s.level <= g);
      const trialMap = { 9: "zhuji", 15: "jindan", 20: "yuanying", 24: "huashen", 32: "lianxu", 38: "heti", 44: "dacheng", 50: "dujie" };
      const tk = nextGate ? trialMap[nextGate] : null;
      const canBreak = s.level === nextGate && s.exp >= BMYL.Math.getExpNext(s.level);
      questHtml = `
        <div class="quest-scroll">
          <div class="quest-scroll-head">
            <strong>◈ 沙盒仙途</strong>
            <span class="tag-pill cyan">${s.age}/${s.lifespan.max}岁</span>
          </div>
          <p class="quest-desc">${s.level === 0 ? "你尚为凡人。点击底栏【吐纳修炼】→【结束本旬】，满60修为即可开脉踏入引灵一层！" : `当前目标：积攒修为突破下一大境界。寿元真实倒计时，善用丹药、灵田与奇遇。`}</p>
          <div class="quest-actions">
            ${canBreak && tk ? `<button class="jade-btn primary sm" id="btn-sb-trial">渡劫突破</button>` : ""}
            <button class="jade-btn sm" id="btn-sb-explore">就地历练</button>
            <button class="jade-btn sm" id="btn-sb-retire">传记结算</button>
          </div>
        </div>`;
    }

    // 底部同伴立绘栏
    const compHtml = s.companions.map(cid => {
      const def = BMYL.Story.COMPANIONS.find(c => c.id === cid);
      if (!def) return "";
      return `
        <div class="comp-chip" data-open-party="1" title="${def.desc}">
          <div class="comp-avatar">${BMYL.Icons.avatar(cid, def.color)}</div>
          <div class="comp-meta">
            <strong>${def.name}</strong>
            <small>${def.role.split(" / ")[0]}</small>
          </div>
        </div>`;
    }).join("");

    // 场景热点摆放（真正像游戏一样把图标摆在山河舞台上！）
    host.innerHTML = `
      <div class="scene-backdrop-box ${loc.cls}">
        ${BMYL.Icons.sceneLandscape(loc.cls)}

        <div class="stage-status-ribbon">
          <div class="stage-title-plaque">
            <h2>${loc.name}</h2>
            <p>${loc.desc}</p>
          </div>
          <div class="stage-pill-row">${alerts.join("")}</div>
        </div>

        ${questHtml}

        <!-- 场景交互热点 -->
        <div class="hotspot focal" style="left:50%;top:56%;" data-go-scene="furnace" title="点击开启百炼炉台">
          <div class="hotspot-orb">${BMYL.Icons.furnace(78, true)}</div>
          <span class="hotspot-label">八封百炼炉 · ${fTier.name}</span>
          ${s.furnace.wall < 50 ? `<span class="hotspot-badge">裂</span>` : ""}
        </div>

        <div class="hotspot" style="left:22%;top:59%;" data-hotspot="farm" title="照料灵田与回元灰">
          <div class="hotspot-orb">${BMYL.Icons.small("herb")}</div>
          <span class="hotspot-label">灵田 · 田力${s.estate.fieldFert}</span>
        </div>

        <div class="hotspot" style="left:33%;top:43%;" data-go-scene="estate" title="打开归庐天衡账本">
          <div class="hotspot-orb">${BMYL.Icons.small("estate")}</div>
          <span class="hotspot-label">${s.sect.unlocked ? "百炉宗 · 归庐" : "归庐 · 天衡台"}</span>
        </div>

        <div class="hotspot" style="left:69%;top:44%;" data-go-scene="map" title="查看四界舆图与游历">
          <div class="hotspot-orb">${BMYL.Icons.small("map")}</div>
          <span class="hotspot-label">四界舆图</span>
        </div>

        <div class="hotspot" style="left:79%;top:62%;" data-hotspot="tea" title="围炉夜话 · 抚平心魔">
          <div class="hotspot-orb">${BMYL.Icons.small("tea")}</div>
          <span class="hotspot-label">围炉茶席</span>
        </div>

        <div class="stage-companion-strip">${compHtml}</div>
      </div>`;

    host.querySelectorAll("[data-go-scene]").forEach(el =>
      el.addEventListener("click", () => app.switchScene(el.dataset.goScene))
    );
    host.querySelectorAll("[data-open-party]").forEach(el =>
      el.addEventListener("click", () => app.switchScene("party"))
    );
    host.querySelectorAll("[data-hotspot='farm']").forEach(el =>
      el.addEventListener("click", () => { app.state.selectedAction = "farm"; app.renderBottomDock(); BMYL.Audio.click(); app.toast("已定策【灵田回元】，点右下角结束本旬执行", "good"); })
    );
    host.querySelectorAll("[data-hotspot='tea']").forEach(el =>
      el.addEventListener("click", () => { app.state.selectedAction = "talk"; app.renderBottomDock(); BMYL.Audio.click(); app.toast("已定策【围炉夜话】，点右下角结束本旬执行", "good"); })
    );

    const qb = document.getElementById("btn-quest-boss");
    if (qb && chObj && chObj.boss) qb.addEventListener("click", () => app.startPresetCombat(chObj.boss, { isChapterBoss: true }));
    const qt = document.getElementById("btn-quest-trial");
    if (qt && chObj && chObj.trialKey) qt.addEventListener("click", () => BMYL.RenderModals.openTrial(app, chObj.trialKey));
    const qh = document.getElementById("btn-quest-hidden");
    if (qh && chObj && chObj.hiddenBoss) qh.addEventListener("click", () => app.startPresetCombat(chObj.hiddenBoss, { isHiddenBoss: true }));
    const qe = document.getElementById("btn-quest-ending");
    if (qe) qe.addEventListener("click", () => BMYL.RenderModals.openEndingChoice(app));
    const qn = document.getElementById("btn-quest-next");
    if (qn) qn.addEventListener("click", () => {
      const res = BMYL.Turn.advanceChapter(app.state);
      if (res.ok) {
        BMYL.VFX.burst(window.innerWidth * 0.5, window.innerHeight * 0.45, "255,217,130", 28);
        app.toast(`解锁新章：第${app.state.chapter}章！`, "good");
        app.renderAll();
      }
    });
    const qbr = document.getElementById("btn-quest-branch");
    if (qbr && chObj) qbr.addEventListener("click", () => {
      if (chObj.branch === "xiaoman" && s.xiaoman === "unknown") BMYL.RenderModals.openXiaomanBranch(app);
      else BMYL.RenderModals.openSimpleScroll(app, `第${chObj.ch}章 · ${chObj.title}`, chObj.summary + `\n\n本章解锁：${chObj.unlockText}`);
    });

    const sbT = document.getElementById("btn-sb-trial");
    if (sbT) sbT.addEventListener("click", () => {
      const trialMap = { 9: "zhuji", 15: "jindan", 20: "yuanying", 24: "huashen", 32: "lianxu", 38: "heti", 44: "dacheng", 50: "dujie" };
      if (trialMap[s.level]) BMYL.RenderModals.openTrial(app, trialMap[s.level]);
    });
    const sbE = document.getElementById("btn-sb-explore");
    if (sbE) sbE.addEventListener("click", () => {
      const mobs = BMYL.Enemies.makeExploreEncounter(loc);
      app.startCombat(mobs, {});
    });
    const sbR = document.getElementById("btn-sb-retire");
    if (sbR) sbR.addEventListener("click", () => BMYL.RenderModals.openChronicle(app));
  },

  // 2. 八封百炼炉台
  furnace(app) {
    const s = app.state;
    const host = document.getElementById("view-furnace");
    const fTier = BMYL.Constants.FURNACE_TIERS.find(t => t.key === s.furnace.tierKey) || BMYL.Constants.FURNACE_TIERS[0];
    const tab = app.furnaceTab || "dan";

    // 圆形摆放八印
    const sealNodes = BMYL.Constants.EIGHT_SEALS.map((sl, i) => {
      const angle = (i * 45 - 90) * Math.PI / 180;
      const rx = 122, ry = 122;
      const left = 150 + Math.cos(angle) * rx - 24;
      const top = 150 + Math.sin(angle) * ry - 24;
      const unlocked = s.furnace.seals.includes(sl.key);
      return `
        <button class="seal-node ${unlocked ? "unlocked" : ""}" style="left:${left}px;top:${top}px;" data-seal-info="${sl.key}" title="${sl.name}：${sl.desc}">
          <strong>${sl.char}</strong>
          <small>${unlocked ? "已启" : "封"}</small>
        </button>`;
    }).join("");

    // 右侧面板内容
    let bodyHtml = "";
    if (tab === "dan") {
      const pills = Object.values(BMYL.Catalog.items).filter(it => it.cat === "pill" && it.recipe);
      bodyHtml = `
        <div class="cycle-ribbon">丹印口径：有方有料且丹品 ≤ ${fTier.maxPillTier} 转 → <strong>100%必成极品</strong>，丹渣入回元灰</div>
        ${pills.map(p => {
          const recStr = Object.entries(p.recipe).map(([id, q]) => `${BMYL.Catalog.items[id].name}×${q}(余${s.items[id] || 0})`).join(" + ");
          const overTier = p.tier > fTier.maxPillTier;
          return `
            <div class="item-card-row">
              <div>
                <strong>${p.name} <span class="tag-pill ${overTier ? "red" : "gold"}">${p.tier}转</span> <small style="display:inline;color:var(--text-dim);">库存 ${s.items[p.id] || 0}</small></strong>
                <small>${p.desc}</small>
                <small style="color:var(--jade-bright);">配方：${recStr}</small>
              </div>
              <button class="jade-btn sm primary" data-brew="${p.id}" ${overTier ? "disabled" : ""}>炼制</button>
            </div>`;
        }).join("")}`;
    } else if (tab === "salvage") {
      const list = Object.entries(s.items).filter(([, q]) => q > 0).map(([id, q]) => ({ info: BMYL.Catalog.items[id], q })).filter(x => x.info && x.info.cat !== "ash");
      bodyHtml = `
        <div class="cycle-ribbon">解印·归墟：回收率严格 <strong>&lt;100%</strong>（归墟+50%），废料转为源质与回元灰。</div>
        ${list.length ? list.map(({ info, q }) => `
          <div class="item-card-row">
            <div>
              <strong>${info.name} <span class="tag-pill">×${q}</span></strong>
              <small>灵机当量 ${info.eq} ｜ 预计得源质 ~${Math.max(1, Math.round(info.eq * 0.78))}</small>
            </div>
            <button class="jade-btn sm" data-salvage="${info.id}">炉解×1</button>
          </div>`).join("") : `<p style="color:var(--text-dim);">暂无可炉解之物。</p>`}`;
    } else if (tab === "core") {
      bodyHtml = `
        <div class="item-card-row">
          <div>
            <strong>温炉修壁（当前 ${s.furnace.wall}/${fTier.maxWall}）</strong>
            <small>耗：炉材·粗灵铁×2 + 灵石×1 → 耐久+${fTier.warmGain}，刮得炉壁灰+1。</small>
          </div>
          <button class="jade-btn sm primary" id="btn-do-warm">温炉</button>
        </div>
        <div style="font-family:var(--font-title);color:var(--gold-bright);font-size:13px;margin-top:4px;">◈ 切换炉芯（三选一）</div>
        ${BMYL.Catalog.CORES.map(c => `
          <div class="item-card-row">
            <div><strong>${c.name} ${s.furnace.core === c.key ? `<span class="tag-pill jade">装配中</span>` : ""}</strong><small>${c.desc}</small></div>
            <button class="jade-btn sm ${s.furnace.core === c.key ? "" : "jade"}" data-core="${c.key}">${s.furnace.core === c.key ? "当前" : "切换"}</button>
          </div>`).join("")}
        <div style="font-family:var(--font-title);color:var(--gold-bright);font-size:13px;margin-top:4px;">◈ 炉录已记招式（${s.furnace.recordedSkills.length}）</div>
        ${s.furnace.recordedSkills.length ? s.furnace.recordedSkills.map(rs => `<div class="tag-pill ember">${rs.name}（${rs.elem}）</div>`).join(" ") : `<small style="color:var(--text-dim);">战斗中使用【炉解残韵】即可记录敌人招式。</small>`}`;
    } else {
      bodyHtml = BMYL.Story.SEAL_PAGES.map(p => {
        const has = s.furnace.pages.includes(p.page);
        return `<div class="item-card-row" style="opacity:${has ? 1 : 0.45};">
          <div><strong>${has ? p.title : `八封残页·第${p.page}页（未得）`}</strong><small>${has ? p.text : `预计于第${p.ch}章线索获取`}</small></div>
        </div>`;
      }).join("");
    }

    host.innerHTML = `
      <div class="furnace-layout">
        <div class="furnace-chamber">
          <div style="font-family:var(--font-title);font-size:18px;color:var(--gold-bright);letter-spacing:2px;margin-bottom:6px;">
            百炼炉 · ${fTier.name}
          </div>
          <div style="font-size:11px;color:var(--text-sub);margin-bottom:6px;">古名：八封炉 / 归元炉 ｜ “老君八卦炉”乃民间误传</div>
          <div class="seal-ring-wrap">
            ${sealNodes}
            <div class="furnace-center-svg">${BMYL.Icons.furnace(170, true)}</div>
          </div>
          <div class="furnace-meters">
            <div class="meter-card"><small>炉壁耐久</small><strong>${s.furnace.wall}/${fTier.maxWall}</strong></div>
            <div class="meter-card"><small>丹品上限</small><strong>${fTier.maxPillTier} 转</strong></div>
            <div class="meter-card"><small>炉中庐容</small><strong>${fTier.shelter}</strong></div>
          </div>
        </div>
        <div class="furnace-panel">
          <div class="panel-tabs">
            <button class="panel-tab ${tab === "dan" ? "active" : ""}" data-ftab="dan">丹印炼丹</button>
            <button class="panel-tab ${tab === "salvage" ? "active" : ""}" data-ftab="salvage">归墟炉解</button>
            <button class="panel-tab ${tab === "core" ? "active" : ""}" data-ftab="core">温炉/炉芯</button>
            <button class="panel-tab ${tab === "pages" ? "active" : ""}" data-ftab="pages">残页(${s.furnace.pages.length}/8)</button>
          </div>
          <div class="panel-body">${bodyHtml}</div>
        </div>
      </div>`;

    host.querySelectorAll("[data-ftab]").forEach(b => b.addEventListener("click", () => { app.furnaceTab = b.dataset.ftab; BMYL.Audio.click(); this.furnace(app); }));
    host.querySelectorAll("[data-seal-info]").forEach(b => b.addEventListener("click", () => {
      const sl = BMYL.Constants.EIGHT_SEALS.find(x => x.key === b.dataset.sealInfo);
      if (sl) BMYL.RenderModals.openSimpleScroll(app, sl.name, `状态：${s.furnace.seals.includes(sl.key) ? "已开启" : `封印中（预计第${sl.unlockCh}章解锁）`}\n\n${sl.desc}`);
    }));
    host.querySelectorAll("[data-brew]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.brewPill(s, b.dataset.brew);
      app.toast(res.msg, res.ok ? "good" : "bad");
      if (res.ok) BMYL.VFX.burst(window.innerWidth * 0.32, window.innerHeight * 0.45, "255,212,112", 24);
      app.renderAll();
    }));
    host.querySelectorAll("[data-salvage]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.salvageItem(s, b.dataset.salvage);
      app.toast(res.msg, res.ok ? "good" : "bad");
      app.renderAll();
    }));
    host.querySelectorAll("[data-core]").forEach(b => b.addEventListener("click", () => {
      s.furnace.core = b.dataset.core;
      BMYL.Audio.click();
      app.toast(`已切换炉芯`, "good");
      this.furnace(app);
    }));
    const wBtn = document.getElementById("btn-do-warm");
    if (wBtn) wBtn.addEventListener("click", () => {
      const res = BMYL.Turn.warmFurnace(s);
      app.toast(res.msg, res.ok ? "good" : "bad");
      app.renderAll();
    });
  },

  // 3. 归庐经营 & 天衡账本 & 百炉宗
  estate(app) {
    const s = app.state;
    const host = document.getElementById("view-estate");
    const sectInfo = BMYL.Constants.SECT_TIERS.find(t => t.key === s.sect.tierKey) || BMYL.Constants.SECT_TIERS[0];

    host.innerHTML = `
      <div class="estate-layout">
        <div class="tianheng-bar">
          <div class="th-metric ${s.estate.veinHealth < 60 ? "warn" : ""}">
            <small>地脉健康</small><strong>${s.estate.veinHealth}%</strong><span class="sub">补给守恒中</span>
          </div>
          <div class="th-metric">
            <small>公共储备结余</small><strong>+${s.estate.lastNet}</strong><span class="sub">当量/旬</span>
          </div>
          <div class="th-metric ${s.estate.turbidity >= 15 ? "warn" : ""}">
            <small>浊气与蚀</small><strong>${s.estate.turbidity} / 20</strong><span class="sub">≥20地脉受损</span>
          </div>
          <div class="th-metric">
            <small>灵田田力</small><strong>${s.estate.fieldFert} / 3</strong><span class="sub">回元灰库存 ${s.items["HUI-01"] || 0}</span>
          </div>
          <div class="th-metric">
            <small>炉壁耐久</small><strong>${s.furnace.wall}/${s.furnace.wallMax}</strong><span class="sub">${s.furnace.wall < 50 ? "裂纹预警" : "稳固"}</span>
          </div>
          <div class="th-metric">
            <small>宗门阶位</small><strong>${sectInfo.name}</strong><span class="sub">${s.sect.unlocked ? `弟子${s.sect.members} · 炉勋${s.sectContrib}` : "Ch15开山百炉宗"}</span>
          </div>
        </div>

        <div class="cycle-ribbon">
          <span>地脉/聚灵阵</span><span class="cycle-arrow">→</span>
          <span>灵田(青芜/灵谷)</span><span class="cycle-arrow">→</span>
          <span>丹房(丹印极品)</span><span class="cycle-arrow">→</span>
          <span>丹渣/炉灰/餐余</span><span class="cycle-arrow">→</span>
          <span><strong>回元灰腐熟</strong></span><span class="cycle-arrow">→</span>
          <span>还田循环（回收率&lt;100%）</span>
        </div>

        <div class="facility-grid">
          ${BMYL.Constants.FACILITIES.map(f => {
            const lv = s.estate.facilities[f.key] || 0;
            const unlocked = s.estate.unlocked || s.chapter >= f.unlockCh || lv > 0;
            const upCost = f.costBase * (lv + 1);
            return `
              <div class="facility-card ${unlocked ? "" : "locked"}">
                <div class="fac-head">
                  <strong>${f.name}</strong>
                  <span class="tag-pill gold">${"★".repeat(lv)}${"☆".repeat(f.maxLv - lv)}</span>
                </div>
                <p class="fac-desc">${f.desc}</p>
                <div class="fac-footer">
                  <small style="color:var(--text-dim);">${unlocked ? (lv >= f.maxLv ? "已满级" : `升级 ${upCost} 灵石`) : `第${f.unlockCh}章开启`}</small>
                  ${unlocked && lv < f.maxLv ? `<button class="jade-btn sm" data-upfac="${f.key}" data-cost="${upCost}" ${s.stones < upCost ? "disabled" : ""}>升级</button>` : ""}
                </div>
              </div>`;
          }).join("")}
        </div>
      </div>`;

    host.querySelectorAll("[data-upfac]").forEach(btn => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.upfac;
        const cost = +btn.dataset.cost;
        if (s.stones < cost) return;
        s.stones -= cost;
        s.estate.facilities[k] = (s.estate.facilities[k] || 0) + 1;
        BMYL.Audio.seal();
        app.toast(`设施已升级！`, "good");
        app.renderAll();
      });
    });
  },

  // 4. 四界舆图
  map(app) {
    const s = app.state;
    const host = document.getElementById("view-map");
    const locs = BMYL.Constants.LOCATIONS;
    const curLoc = locs.find(l => l.id === s.location) || locs[0];
    const selId = app.selectedMapLoc || s.location;
    const selLoc = locs.find(l => l.id === selId) || curLoc;

    // 连线 SVG
    const lines = [];
    for (let i = 0; i < locs.length - 1; i++) {
      lines.push(`<line x1="${locs[i].x}%" y1="${locs[i].y}%" x2="${locs[i + 1].x}%" y2="${locs[i + 1].y}%" stroke="rgba(230,179,85,0.28)" stroke-width="1.6" stroke-dasharray="4 4"/>`);
    }

    host.innerHTML = `
      <div class="map-canvas-box">
        <svg class="map-lines-svg">${lines.join("")}</svg>
        ${locs.map(l => {
          const unlocked = s.mode === "sandbox" ? true : s.chapter >= l.unlockCh;
          const isCur = l.id === s.location;
          return `
            <div class="map-node ${isCur ? "current" : ""} ${!unlocked ? "locked" : ""}" style="left:${l.x}%;top:${l.y}%;" data-loc="${l.id}">
              <strong>${l.name}</strong>
              <small>${l.realm} · 灵机${l.qi}× · 危${"★".repeat(l.danger)}</small>
            </div>`;
        }).join("")}
      </div>
      <div class="map-detail-bar">
        <div>
          <strong style="font-family:var(--font-title);font-size:15px;color:var(--gold-bright);">${selLoc.realm} · ${selLoc.name}</strong>
          <div style="font-size:11px;color:var(--text-sub);margin-top:2px;">${selLoc.desc}</div>
        </div>
        <div style="display:flex;gap:8px;">
          ${selLoc.id !== s.location ? `<button class="jade-btn primary sm" id="btn-travel-loc" ${(s.mode === "canon" && s.chapter < selLoc.unlockCh) ? "disabled" : ""}>赶路前往（1旬）</button>` : `<span class="tag-pill jade">当前所在</span>`}
        </div>
      </div>`;

    host.querySelectorAll("[data-loc]").forEach(el => {
      el.addEventListener("click", () => {
        app.selectedMapLoc = el.dataset.loc;
        this.map(app);
      });
    });

    const tr = document.getElementById("btn-travel-loc");
    if (tr) tr.addEventListener("click", () => {
      s.location = selLoc.id;
      s.time.totalXun += 1;
      BMYL.State.addLog(s, `御风赶路一旬，抵达【${selLoc.realm}·${selLoc.name}】。`, "good");
      BMYL.Audio.click();
      app.toast(`已抵达 ${selLoc.name}`, "good");
      app.renderAll();
    });
  },

  // 5. 众灵：同伴 / 四灵 / 灵宠 / 道心因果
  party(app) {
    const s = app.state;
    const host = document.getElementById("view-party");
    host.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div class="tianheng-bar" style="grid-template-columns:repeat(5,1fr);">
          <div class="th-metric"><small>道心·护</small><strong>${s.daoHeart.护.toFixed(1)}</strong><span class="sub">守眼前人</span></div>
          <div class="th-metric"><small>道心·问</small><strong>${s.daoHeart.问.toFixed(1)}</strong><span class="sub">追真相算账</span></div>
          <div class="th-metric"><small>道心·容</small><strong>${s.daoHeart.容.toFixed(1)}</strong><span class="sub">纳被弃之物</span></div>
          <div class="th-metric"><small>功德</small><strong>${s.karma.merit.toFixed(1)}</strong><span class="sub">减劫生机缘</span></div>
          <div class="th-metric"><small>业力</small><strong>${s.karma.debt.toFixed(1)}</strong><span class="sub">引心魔业火</span></div>
        </div>

        <h3 style="font-family:var(--font-title);color:var(--gold-bright);">◈ 同行伙伴（${s.companions.length}/4）</h3>
        <div class="party-grid">
          ${BMYL.Story.COMPANIONS.map(c => {
            const joined = s.companions.includes(c.id);
            return `
              <div class="party-card" style="opacity:${joined ? 1 : 0.48};">
                <div class="party-card-head">
                  <div class="comp-avatar">${BMYL.Icons.avatar(c.id, c.color)}</div>
                  <div>
                    <strong>${c.name}</strong>
                    <div style="font-size:10px;color:var(--text-sub);">${c.title}</div>
                  </div>
                </div>
                <p class="fac-desc">${c.desc}</p>
                <div style="display:flex;gap:4px;flex-wrap:wrap;">
                  <span class="tag-pill ${joined ? "jade" : ""}">${joined ? "已入队" : `Ch${c.joinCh}入队`}</span>
                  <span class="tag-pill gold">${c.personalTag}</span>
                </div>
              </div>`;
          }).join("")}
        </div>

        <h3 style="font-family:var(--font-title);color:var(--gold-bright);">◈ 四灵与奇焰</h3>
        <div class="party-grid">
          ${BMYL.Catalog.FOUR_SPIRITS.map(sp => {
            const has = s.spirits.includes(sp.id);
            return `<div class="party-card" style="opacity:${has ? 1 : 0.45};">
              <strong>${sp.name} <span class="tag-pill ${has ? "jade" : ""}">${has ? "已归位" : `Ch${sp.unlockCh}`}</span></strong>
              <small style="color:var(--text-sub);">${sp.skill}</small>
            </div>`;
          }).join("")}
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${BMYL.Catalog.FLAMES.map(f => {
            const has = s.flames.includes(f.id);
            return `<span class="tag-pill ${has ? "ember" : ""}">${has ? "🔥 " : ""}${f.name}</span>`;
          }).join("")}
        </div>
      </div>`;
  }
};
