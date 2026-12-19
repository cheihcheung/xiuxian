/* 应用主控制器：启动、创角、场景切换、HUD 刷新、战斗接入、快捷键 */
window.BMYL = window.BMYL || {};

BMYL.App = {
  state: null,
  combat: null,
  scene: "stage",
  furnaceTab: "dan",
  creatorDraft: null,
  creatorLocked: {},
  rerollsLeft: 2,

  init() {
    BMYL.VFX.init();
    // 封面大炉 SVG
    const titleArt = document.getElementById("title-furnace-art");
    if (titleArt) titleArt.innerHTML = BMYL.Icons.furnace(170, true);

    // 导航小图标
    ["stage", "furnace", "estate", "map", "party"].forEach(k => {
      const el = document.getElementById(`nav-icon-${k}`);
      if (el) el.innerHTML = BMYL.Icons.small(k);
    });

    // 若有存档则显示继续按钮
    if (BMYL.State.hasSave()) {
      const btn = document.getElementById("btn-continue-save");
      btn.style.display = "flex";
      const s = BMYL.State.load();
      if (s) {
        document.getElementById("continue-save-desc").textContent = `${s.name} · ${BMYL.Math.getRealmLabel(s.level)} · 第${s.time.year}年`;
      }
    }

    // 封面事件
    document.getElementById("btn-start-canon").addEventListener("click", () => {
      BMYL.Audio.click();
      this.state = BMYL.State.createCanonState();
      BMYL.State.save(this.state);
      this.enterGame();
    });
    document.getElementById("btn-start-sandbox").addEventListener("click", () => {
      BMYL.Audio.click();
      this.rerollsLeft = 2;
      this.creatorLocked = {};
      this.creatorDraft = BMYL.State.rollSandboxDraft({});
      this.renderCreator();
      this.showScreen("creator");
    });
    document.getElementById("btn-continue-save").addEventListener("click", () => {
      BMYL.Audio.click();
      const s = BMYL.State.load();
      if (s) { this.state = s; this.enterGame(); }
    });
    document.getElementById("btn-title-lore").addEventListener("click", () => BMYL.RenderModals.openLoreOverview());
    document.getElementById("btn-title-audio").addEventListener("click", (e) => {
      const on = BMYL.Audio.toggle();
      e.currentTarget.textContent = `雅乐：${on ? "开" : "关"}`;
    });

    // 创角事件
    document.getElementById("btn-creator-back").addEventListener("click", () => this.showScreen("title"));
    document.getElementById("btn-creator-canon-jump").addEventListener("click", () => {
      this.state = BMYL.State.createCanonState();
      this.enterGame();
    });
    document.getElementById("btn-creator-reroll").addEventListener("click", () => {
      if (this.rerollsLeft <= 0) return;
      this.rerollsLeft -= 1;
      const nameVal = document.getElementById("creator-name")?.value || "林尘";
      this.creatorDraft = BMYL.State.rollSandboxDraft(Object.assign({ name: nameVal }, this.creatorLocked));
      BMYL.Audio.click();
      this.renderCreator();
    });
    document.getElementById("btn-creator-confirm").addEventListener("click", () => {
      const nameVal = document.getElementById("creator-name")?.value || "林尘";
      this.creatorDraft.name = nameVal;
      this.state = BMYL.State.createSandboxState(this.creatorDraft);
      BMYL.State.save(this.state);
      this.enterGame();
    });

    // 场景导航
    document.querySelectorAll(".scene-tab").forEach(btn => {
      btn.addEventListener("click", () => this.switchScene(btn.dataset.scene));
    });

    // 顶部系统键
    document.getElementById("hud-player-card").addEventListener("click", () => BMYL.RenderModals.openCharSheet(this));
    document.getElementById("btn-open-char").addEventListener("click", () => BMYL.RenderModals.openCharSheet(this));
    document.getElementById("btn-open-bag").addEventListener("click", () => BMYL.RenderModals.openBag(this));
    document.getElementById("btn-open-catalog").addEventListener("click", () => BMYL.RenderModals.openCatalog());
    document.getElementById("btn-open-chronicle").addEventListener("click", () => BMYL.RenderModals.openChronicle(this));
    document.getElementById("btn-save-game").addEventListener("click", () => {
      BMYL.State.save(this.state);
      BMYL.Audio.click();
      this.toast("存档已落定", "good");
    });
    document.getElementById("btn-toggle-audio").addEventListener("click", () => {
      const on = BMYL.Audio.toggle();
      this.toast(`雅乐已${on ? "开启" : "静音"}`);
    });

    // 折叠简报
    document.getElementById("log-ribbon-toggle").addEventListener("click", () => {
      const rib = document.getElementById("log-ribbon");
      rib.classList.toggle("collapsed");
      document.getElementById("log-toggle-hint").textContent = rib.classList.contains("collapsed") ? "展开" : "收起";
    });

    // 结束本旬大印按钮
    document.getElementById("btn-end-xun").addEventListener("click", () => this.doEndXun());

    // 空格快捷结束本旬（非弹窗非战斗时）
    window.addEventListener("keydown", (e) => {
      if (e.code === "Space" && !this.combat && document.getElementById("modal-backdrop").classList.contains("hidden") && document.getElementById("screen-game").classList.contains("active")) {
        e.preventDefault();
        this.doEndXun();
      }
    });
  },

  showScreen(name) {
    document.querySelectorAll(".screen").forEach(sc => sc.classList.remove("active"));
    document.getElementById(`screen-${name}`).classList.add("active");
  },

  enterGame() {
    this.combat = null;
    document.body.classList.remove("in-combat");
    this.showScreen("game");
    this.switchScene("stage");
    this.renderAll();
  },

  switchScene(name) {
    this.scene = name;
    document.querySelectorAll(".scene-tab").forEach(t => t.classList.toggle("active", t.dataset.scene === name));
    document.querySelectorAll(".stage-view").forEach(v => v.classList.remove("active"));
    document.getElementById(`view-${name}`)?.classList.add("active");
    BMYL.Audio.click();
    this.renderActiveScene();
  },

  doEndXun() {
    if (!this.state || this.combat) return;
    const res = BMYL.Turn.endXun(this.state);
    BMYL.VFX.burst(window.innerWidth - 65, window.innerHeight - 60, "255,212,112", 16);
    this.renderAll();
    if (res.followup) {
      if (res.followup.kind === "event") BMYL.RenderModals.openEvent(this, res.followup.data);
      else if (res.followup.kind === "encounter") BMYL.RenderModals.openEncounter(this, res.followup.data);
      else if (res.followup.kind === "combat") this.startCombat(res.followup.mobs, {});
      else if (res.followup.kind === "death") BMYL.RenderModals.openDeath(this);
    }
  },

  startPresetCombat(presetKey, meta = {}) {
    const fn = BMYL.Enemies.PRESETS[presetKey];
    if (!fn) { this.toast("战斗预设未找到", "bad"); return; }
    this.startCombat(fn(), meta);
  },

  startCombat(enemies, meta = {}) {
    this.combat = BMYL.Combat.start(this.state, enemies, meta);
    document.body.classList.add("in-combat");
    document.querySelectorAll(".stage-view").forEach(v => v.classList.remove("active"));
    document.getElementById("view-combat").classList.add("active");
    BMYL.Audio.seal();
    BMYL.RenderCombat(this);
  },

  exitCombat() {
    this.combat = null;
    document.body.classList.remove("in-combat");
    this.switchScene(this.scene);
    BMYL.State.save(this.state);
    this.renderAll();
  },

  renderCreator() {
    const d = this.creatorDraft;
    document.getElementById("creator-reroll-left").textContent = `剩余重掷：${this.rerollsLeft} 次`;
    document.getElementById("btn-creator-reroll").disabled = this.rerollsLeft <= 0;
    document.getElementById("creator-content").innerHTML = `
      <div class="creator-panel">
        <h3>一、姓名与命格</h3>
        <input class="creator-input" id="creator-name" value="${d.name}" maxlength="8" placeholder="输入道号/姓名" />
        <div class="stat-kv-grid">
          <div class="stat-kv"><small>出身</small><strong>${d.origin.name}</strong></div>
          <div class="stat-kv"><small>凡人寿元</small><strong>${d.lifeBase} 岁</strong></div>
          <div class="stat-kv"><small>容量档</small><strong>${d.cap.name}(${d.cap.cap}/旬)</strong></div>
        </div>
        <div class="modal-story-text" style="font-size:12px;">
          灵根：<strong>${d.rootTier.name}</strong>（${d.attrs.join(" / ") || "无脉·走百艺/体修旁路"}）\n${d.rootTier.desc}\n\n体质：<strong>${d.consti.name}</strong>（${d.consti.rarity}）· ${d.consti.desc}\n旧物：${d.origin.heirloom} ｜ 专长：${d.origin.skill}
        </div>
        <div class="modal-story-text" style="font-size:12px;border-color:var(--jade);">
          开局引子【${d.hook.name}】：${d.hook.desc}
        </div>
      </div>
      <div class="creator-panel">
        <h3>二、自选锁定出身（重掷保留）</h3>
        <div class="creator-grid-2">
          ${BMYL.Constants.ORIGINS.map(o => `
            <button class="creator-choice ${d.origin.key === o.key ? "selected" : ""}" data-pick-origin="${o.key}">
              <strong>${o.name}</strong>
              <small>${o.skill} · 灵石${o.stones}</small>
            </button>`).join("")}
        </div>
      </div>`;
    document.querySelectorAll("[data-pick-origin]").forEach(btn => {
      btn.addEventListener("click", () => {
        const o = BMYL.Constants.ORIGINS.find(x => x.key === btn.dataset.pickOrigin);
        if (o) {
          this.creatorLocked.origin = o;
          this.creatorDraft.origin = o;
          this.renderCreator();
        }
      });
    });
  },

  renderAll() {
    if (!this.state) return;
    this.renderHUD();
    this.renderBottomDock();
    this.renderLogs();
    if (this.combat) BMYL.RenderCombat(this);
    else this.renderActiveScene();
  },

  renderActiveScene() {
    const fn = BMYL.RenderScenes[this.scene];
    if (fn) fn(this);
  },

  renderHUD() {
    const s = this.state;
    const st = BMYL.Math.calcStats(s);
    const season = BMYL.Constants.SEASONS[s.time.seasonIdx];
    const loc = BMYL.Constants.LOCATIONS.find(l => l.id === s.location) || BMYL.Constants.LOCATIONS[0];

    document.getElementById("hud-player-avatar").innerHTML = BMYL.Icons.avatar("player", "#e6b355");
    document.getElementById("hud-name").textContent = s.name;
    document.getElementById("hud-realm").textContent = BMYL.Math.getRealmLabel(s.level);
    document.getElementById("hud-age").textContent = `${s.age}/${s.lifespan.max}岁`;

    document.getElementById("hud-hp-fill").style.width = `${Math.min(100, Math.round(s.hp / st.hpMax * 100))}%`;
    document.getElementById("hud-hp-val").textContent = `${s.hp}/${st.hpMax}`;
    document.getElementById("hud-qi-fill").style.width = `${st.qiMax > 0 ? Math.min(100, Math.round(s.qi / st.qiMax * 100)) : 0}%`;
    document.getElementById("hud-qi-val").textContent = `${s.qi}/${st.qiMax}`;

    const loadBar = document.getElementById("hud-load-fill").closest(".mini-bar");
    loadBar.className = "mini-bar load" + (st.loadPct >= 100 ? " danger" : st.loadPct >= 80 ? " warn" : "");
    document.getElementById("hud-load-fill").style.width = `${Math.min(100, st.loadPct)}%`;
    document.getElementById("hud-load-val").textContent = `${st.loadPct}%`;

    const seaEl = document.getElementById("hud-season");
    seaEl.textContent = season.name;
    seaEl.className = `season-seal ${season.cls}`;
    document.getElementById("hud-date").textContent = `第 ${s.time.year} 年 · 第 ${s.time.xun} 旬`;
    document.getElementById("hud-tide").textContent = s.world.tide;
    document.getElementById("hud-location").textContent = `${loc.realm} · ${loc.name}`;
    document.getElementById("hud-qi-density").textContent = `灵机 ${loc.qi}×`;
    document.getElementById("hud-chapter-tag").textContent = s.mode === "canon" ? `第${s.chapter}章` : "沙盒";

    document.getElementById("hud-resources").innerHTML = `
      <span class="res-chip" title="灵石（1下品=1当量）">${BMYL.Icons.small("stone")}<span class="rl">石</span><span class="rv">${s.stones}</span></span>
      <span class="res-chip" title="源质（炉解回收）">${BMYL.Icons.small("ess")}<span class="rl">源</span><span class="rv">${s.ess}</span></span>
      <span class="res-chip" title="回元灰">${BMYL.Icons.small("ash")}<span class="rl">灰</span><span class="rv">${s.items["HUI-01"] || 0}</span></span>
      ${s.wish > 0 ? `<span class="res-chip" title="灵愿">${BMYL.Icons.small("wish")}<span class="rl">愿</span><span class="rv">${s.wish}</span></span>` : ""}
      ${s.sect.unlocked ? `<span class="res-chip" title="炉勋（宗门贡献）">${BMYL.Icons.small("medal")}<span class="rl">勋</span><span class="rv">${s.sectContrib}</span></span>` : ""}`;

    const expNext = BMYL.Math.getExpNext(s.level);
    document.getElementById("hud-exp-label").textContent = expNext > 0 ? `修为 ${s.exp}/${expNext}` : "已达圆满";
    document.getElementById("hud-exp-fill").style.width = `${expNext > 0 ? Math.min(100, Math.round(s.exp / expNext * 100)) : 100}%`;
  },

  renderBottomDock() {
    const s = this.state;
    const dock = document.getElementById("action-dock");
    dock.innerHTML = BMYL.Constants.XUN_ACTIONS.map(a => `
      <button class="action-card ${s.selectedAction === a.key ? "selected" : ""}" data-xun-act="${a.key}">
        ${BMYL.Icons.small(a.icon)}
        <strong>${a.name}</strong>
        <small>${a.sub}</small>
      </button>`).join("");
    dock.querySelectorAll("[data-xun-act]").forEach(btn => {
      btn.addEventListener("click", () => {
        s.selectedAction = btn.dataset.xunAct;
        BMYL.Audio.click();
        this.renderBottomDock();
      });
    });
  },

  renderLogs() {
    const feed = document.getElementById("log-feed");
    feed.innerHTML = this.state.logs.slice(0, 16).map(l => `<div class="log-entry ${l.cls}"><strong>${l.tag}</strong> ${l.text}</div>`).join("");
  },

  toast(msg, cls = "") {
    const host = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = `toast ${cls}`;
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => el.remove(), 2650);
  }
};

document.addEventListener("DOMContentLoaded", () => BMYL.App.init());
