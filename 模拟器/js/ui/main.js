/* 主控制器 v2.0：开机进度动画 / 标题读档 / 精力行动坞 / 剧情与战斗全屏切换 / 手机桌面双端 HUD */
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
    document.getElementById("boot-furnace-art").innerHTML = BMYL.Icons.furnace(140, true);
    document.getElementById("title-furnace-art").innerHTML = BMYL.Icons.furnace(150, true);
    ["stage", "furnace", "estate", "map", "party"].forEach(k => {
      const el = document.getElementById(`nav-icon-${k}`);
      if (el) el.innerHTML = BMYL.Icons.small(k);
    });

    // 开机加载动画（需求 12，约 1.3s，轻触可跳过）
    this.runBoot();
    this.bindEvents();
  },

  runBoot() {
    const steps = ["点燃丹炉…", "铺开三界一墟…", "清点灵草丹药…", "唤醒灰团…", "炉火已旺，请入道"];
    const fill = document.getElementById("boot-bar-fill");
    const txt = document.getElementById("boot-step-text");
    let idx = 0, done = false;
    const finish = () => {
      if (done) return; done = true;
      clearInterval(timer);
      this.refreshTitleSave();
      this.showScreen("title");
    };
    const timer = setInterval(() => {
      idx++;
      const pct = Math.min(100, Math.round((idx / steps.length) * 100));
      fill.style.width = `${pct}%`;
      txt.textContent = steps[Math.min(idx, steps.length - 1)];
      if (idx >= steps.length) setTimeout(finish, 180);
    }, 240);
    document.getElementById("screen-boot").addEventListener("click", finish);
  },

  refreshTitleSave() {
    const btn = document.getElementById("btn-continue-save");
    if (BMYL.State.hasSave()) {
      const s = BMYL.State.load();
      if (s) {
        btn.style.display = "flex";
        document.getElementById("continue-save-desc").textContent =
          `${s.name} · Lv${s.level} ${BMYL.Math.getRealmLabel(s.level)} · 入道 ${BMYL.Constants.fmtTime(s.time.totalDays)}`;
        return;
      }
    }
    btn.style.display = "none";
  },

  bindEvents() {
    document.getElementById("btn-start-canon").addEventListener("click", () => {
      BMYL.Audio.click();
      BMYL.RenderModals.openCanonCreator(this);
    });
    document.getElementById("btn-start-sandbox").addEventListener("click", () => {
      BMYL.Audio.click();
      this.rerollsLeft = 2; this.creatorLocked = {};
      this.creatorDraft = BMYL.State.rollSandboxDraft({});
      this.renderCreator(); this.showScreen("creator");
    });
    document.getElementById("btn-continue-save").addEventListener("click", () => {
      const s = BMYL.State.load();
      if (s) { this.state = s; this.enterGame(); }
    });
    document.getElementById("btn-title-settings").addEventListener("click", () => BMYL.RenderModals.openSettings(this));
    document.getElementById("btn-title-lore").addEventListener("click", () => BMYL.RenderModals.openLoreOverview());
    document.getElementById("btn-title-audio").addEventListener("click", (e) => {
      e.currentTarget.textContent = `雅乐：${BMYL.Audio.toggle() ? "开" : "关"}`;
    });

    // 创角
    document.getElementById("btn-creator-back").addEventListener("click", () => this.showScreen("title"));
    document.getElementById("btn-creator-canon-jump").addEventListener("click", () => {
      BMYL.RenderModals.openCanonCreator(this);
    });
    document.getElementById("btn-creator-reroll").addEventListener("click", () => {
      if (this.rerollsLeft <= 0) return;
      this.rerollsLeft -= 1;
      const n = document.getElementById("creator-name")?.value || "林尘";
      this.creatorDraft = BMYL.State.rollSandboxDraft(Object.assign({ name: n }, this.creatorLocked));
      this.renderCreator();
    });
    document.getElementById("btn-creator-confirm").addEventListener("click", () => {
      this.creatorDraft.name = document.getElementById("creator-name")?.value || "林尘";
      this.state = BMYL.State.createSandboxState(this.creatorDraft);
      BMYL.State.save(this.state, true);
      this.enterGame();
    });

    // 导航 / 顶部按钮
    document.querySelectorAll(".scene-tab").forEach(btn => btn.addEventListener("click", () => this.switchScene(btn.dataset.scene)));
    document.getElementById("hud-player-card").addEventListener("click", () => BMYL.RenderModals.openCharSheet(this));
    document.getElementById("btn-ap-info").addEventListener("click", () => BMYL.RenderModals.openApInfo());
    document.getElementById("btn-open-quests")?.addEventListener("click", () => {
      const hasReady = this.state && ((BMYL.Quests && BMYL.Quests.SIDE_QUESTS) || []).some(sq => BMYL.Turn.getSideQuestProgress(this.state, sq).ready);
      BMYL.RenderModals.openQuests(this, hasReady ? "side" : undefined);
    });
    // 菜单按钮
    document.getElementById("btn-open-menu").addEventListener("click", () => BMYL.RenderModals.openMenu(this));
    // 实时生命线流速切换（暂停 / 1× / 5×，桌面+手机共用，阻止冒泡误打开修士面板！）
    const toggleLifeSpeed = (e) => {
      e.stopPropagation();
      if (!this.state) return;
      const cur = this.state.lifeSpeed ?? 1;
      this.state.lifeSpeed = cur === 0 ? 1 : cur === 1 ? 5 : 0;
      BMYL.State.save(this.state);
      this.renderHUD();
      this.toast(`生命线流速：${this.state.lifeSpeed === 0 ? "已暂停" : this.state.lifeSpeed === 1 ? "正常流逝(1×)" : "五倍流逝(5×)"}`, "good");
    };
    document.getElementById("btn-life-speed")?.addEventListener("click", toggleLifeSpeed);
    document.getElementById("btn-mob-life-speed")?.addEventListener("click", toggleLifeSpeed);

    // 启动实时生命线心跳（每秒推进 1天×lifeSpeed；阅读剧情/弹窗/战斗时自动暂停！）
    if (!this._lifeTimer) {
      this._lifeTimer = setInterval(() => {
        if (!this.state || this.state.ended) return;
        if (!document.getElementById("screen-game").classList.contains("active")) return;
        if (document.body.classList.contains("in-fullscreen-stage")) return;
        const bd = document.getElementById("modal-backdrop");
        if (bd && !bd.classList.contains("hidden")) return;
        const spd = this.state.lifeSpeed ?? 1;
        if (spd <= 0) return;
        const res = BMYL.Turn.tickLife(this.state, spd);
        this.renderHUD();
        if (res.died) BMYL.RenderModals.openDeath(this);
      }, 1000);
    }

    // 快进 & 过10天
    document.getElementById("btn-skip-days").addEventListener("click", () => BMYL.RenderModals.openSkipMenu(this));
    document.getElementById("btn-pass-10").addEventListener("click", () => {
      if (!this.state) return;
      const res = BMYL.Turn.advanceDays(this.state, 10, true);
      this.renderAll();
      if (res.followup && res.followup.kind === "pact") BMYL.RenderModals.openPactChoice(this);
      else if (res.followup && res.followup.kind === "combat") this.startCombat(res.followup.mobs, res.followup.meta || {});
      else if (res.followup && res.followup.kind === "event") BMYL.RenderModals.openEvent(this, res.followup.data);
      else if (res.followup && res.followup.kind === "death") BMYL.RenderModals.openDeath(this);
      else this.toast(`已过 10 天（入道 ${BMYL.Constants.fmtTime(this.state.time.totalDays)}），精力已回满 ${BMYL.Constants.fmtNum(this.state.ap)}/${BMYL.Constants.fmtNum(this.state.apMax)}`, "good");
    });
  },

  showScreen(name) {
    document.querySelectorAll(".screen").forEach(sc => sc.classList.remove("active"));
    document.getElementById(`screen-${name}`).classList.add("active");
    if (name === "title") this.refreshTitleSave();
  },

  enterGame() {
    this.combat = null;
    document.body.classList.remove("in-fullscreen-stage");
    this.showScreen("game");
    this.switchScene("stage");
    this.renderAll();
    // 若有待演开局剧情（如《验脉之辱》），立即切入一句一屏小说舞台！
    if (this.state.pendingScene) {
      BMYL.RenderStory.play(this, this.state.pendingScene);
    }
  },

  switchScene(name) {
    this.scene = name;
    document.querySelectorAll(".scene-tab").forEach(t => t.classList.toggle("active", t.dataset.scene === name));
    document.querySelectorAll(".stage-view").forEach(v => v.classList.remove("active"));
    document.getElementById(`view-${name}`)?.classList.add("active");
    this.renderActiveScene();
  },

  doAction(actKey) {
    const res = BMYL.Turn.performAction(this.state, actKey);
    if (!res.ok) { this.toast(res.msg, "bad"); return; }
    this.toast(res.msg, "good");
    this.renderAll();
    if (res.followup) {
      if (res.followup.kind === "scene") BMYL.RenderStory.play(this, res.followup.sceneKey);
      else if (res.followup.kind === "pact") BMYL.RenderModals.openPactChoice(this);
      else if (res.followup.kind === "event") BMYL.RenderModals.openEvent(this, res.followup.data);
      else if (res.followup.kind === "encounter") BMYL.RenderModals.openEncounter(this, res.followup.data);
      else if (res.followup.kind === "combat") this.startCombat(res.followup.mobs, res.followup.meta || {});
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
    document.body.classList.add("in-fullscreen-stage");
    document.querySelectorAll(".stage-view").forEach(v => v.classList.remove("active"));
    document.getElementById("view-combat").classList.add("active");
    BMYL.Audio.seal();
    BMYL.RenderCombat(this);
  },

  exitCombat() {
    this.combat = null;
    document.body.classList.remove("in-fullscreen-stage");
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
        <input class="creator-input" id="creator-name" value="${d.name}" maxlength="8" />
        <div class="stat-kv-grid">
          <div class="stat-kv"><small>出身</small><strong>${d.origin.name}</strong></div>
          <div class="stat-kv"><small>凡人寿元</small><strong>${d.lifeBase}岁</strong></div>
          <div class="stat-kv"><small>容量</small><strong>${d.cap.name}</strong></div>
        </div>
        <div class="modal-story-text" style="font-size:12px;">
          灵根：<strong>${d.rootTier.name}</strong>（${d.attrs.join("/") || "无脉"}）\n体质：<strong>${d.consti.name}</strong> · ${d.consti.desc}\n引子：${d.hook.name} —— ${d.hook.desc}
        </div>
      </div>
      <div class="creator-panel">
        <h3>二、自选锁定出身</h3>
        <div class="creator-grid-2">
          ${BMYL.Constants.ORIGINS.map(o => `<button class="creator-choice ${d.origin.key === o.key ? "selected" : ""}" data-pick-origin="${o.key}"><strong>${o.name}</strong><small>${o.skill} · 石${o.stones}</small></button>`).join("")}
        </div>
      </div>`;
    document.querySelectorAll("[data-pick-origin]").forEach(btn => btn.addEventListener("click", () => {
      const o = BMYL.Constants.ORIGINS.find(x => x.key === btn.dataset.pickOrigin);
      if (o) { this.creatorLocked.origin = o; this.creatorDraft.origin = o; this.renderCreator(); }
    }));
  },

  renderAll() {
    if (!this.state) return;
    this.renderHUD();
    this.renderBottomDock();
    if (this.combat) BMYL.RenderCombat(this);
    else this.renderActiveScene();
  },

  renderActiveScene() {
    if (BMYL.RenderScenes && typeof BMYL.RenderScenes[this.scene] === "function") {
      BMYL.RenderScenes[this.scene](this);
    }
  },

  renderHUD() {
    const s = this.state;
    const st = BMYL.Math.calcStats(s);
    const season = BMYL.Constants.SEASONS[s.time.seasonIdx];
    const loc = BMYL.Constants.LOCATIONS.find(l => l.id === s.location) || BMYL.Constants.LOCATIONS[0];
    const expNext = BMYL.Math.getExpNext(s.level);
    const expPct = expNext > 0 ? Math.min(100, Math.round(s.exp / expNext * 100)) : 100;

    document.getElementById("hud-player-avatar").innerHTML = BMYL.Icons.avatar("player", "#e6b355", s.name);
    document.getElementById("hud-name").textContent = s.name;
    document.getElementById("hud-realm").textContent = BMYL.Math.getRealmLabel(s.level);
    document.getElementById("hud-lv").textContent = `Lv${s.level}/${BMYL.Constants.MAX_LEVEL}`;

    // 桌面 3×2 属性进度条（血/灵/修/体/神/毅）
    const bodyCap = Math.max(25, Math.round(BMYL.Math.getStdBody(s.level) * 1.25));
    const bodyPct = Math.min(100, Math.round((s.body.筋骨 / bodyCap) * 100));
    const spiritPct = Math.min(100, Math.round((s.body.神魂 / bodyCap) * 100));
    const willVal = Math.max(0, Math.min(100, Math.round(100 - s.status.heartDemon)));
    const willCls = willVal < 40 ? " danger" : willVal < 70 ? " warn" : "";

    const fmt = (n) => BMYL.Constants.fmtNum(n);
    document.getElementById("hud-hp-fill").style.width = `${Math.min(100, Math.round(s.hp / st.hpMax * 100))}%`;
    document.getElementById("hud-hp-val").textContent = fmt(s.hp);
    document.getElementById("hud-qi-fill").style.width = `${st.qiMax > 0 ? Math.min(100, Math.round(s.qi / st.qiMax * 100)) : 0}%`;
    document.getElementById("hud-qi-val").textContent = fmt(s.qi);
    document.getElementById("hud-exp-fill-top").style.width = `${expPct}%`;
    document.getElementById("hud-exp-val-top").textContent = `${expPct}%`;
    document.getElementById("hud-body-fill").style.width = `${bodyPct}%`;
    document.getElementById("hud-body-val").textContent = fmt(s.body.筋骨);
    document.getElementById("hud-spirit-fill").style.width = `${spiritPct}%`;
    document.getElementById("hud-spirit-val").textContent = fmt(s.body.神魂);
    document.getElementById("hud-will-fill").style.width = `${willVal}%`;
    document.getElementById("hud-will-fill").closest(".mini-bar").className = "mini-bar will" + willCls;
    document.getElementById("hud-will-val").textContent = `${willVal}%`;

    // 手机第 2 行 3×2 属性进度条
    document.getElementById("mob-hp-fill").style.width = `${Math.min(100, Math.round(s.hp / st.hpMax * 100))}%`;
    document.getElementById("mob-hp-val").textContent = fmt(s.hp);
    document.getElementById("mob-qi-fill").style.width = `${st.qiMax > 0 ? Math.min(100, Math.round(s.qi / st.qiMax * 100)) : 0}%`;
    document.getElementById("mob-qi-val").textContent = fmt(s.qi);
    document.getElementById("mob-exp-fill").style.width = `${expPct}%`;
    document.getElementById("mob-exp-val").textContent = `${expPct}%`;
    document.getElementById("mob-body-fill").style.width = `${bodyPct}%`;
    document.getElementById("mob-body-val").textContent = fmt(s.body.筋骨);
    document.getElementById("mob-spirit-fill").style.width = `${spiritPct}%`;
    document.getElementById("mob-spirit-val").textContent = fmt(s.body.神魂);
    document.getElementById("mob-will-fill").style.width = `${willVal}%`;
    document.getElementById("mob-will-fill").closest(".mini-bar").className = "mini-bar will" + willCls;
    document.getElementById("mob-will-val").textContent = `${willVal}%`;

    // 手机第 3 行 3 列属性格（绝不遮挡，动态三界货币！）
    const curName = BMYL.Constants.getCurrencyName(s.level);
    const ljLabel = s.laojun && s.laojun.awake ? (s.laojun.sleeping ? "眠" : `${s.laojun.soul}`) : "封";
    document.getElementById("mob-stat-grid").innerHTML = `
      <div class="mob-stat-cell"><span>${curName}</span><strong>${s.stones}</strong></div>
      <div class="mob-stat-cell"><span>道源</span><strong>${s.ess}</strong></div>
      <div class="mob-stat-cell"><span>财露</span><strong>${s.exposure || 0}</strong></div>
      <div class="mob-stat-cell"><span>老君魂</span><strong>${ljLabel}</strong></div>
      <div class="mob-stat-cell"><span>入道</span><strong>${BMYL.Constants.fmtTime(s.time.totalDays)}</strong></div>
      <div class="mob-stat-cell"><span>寿元</span><strong>${s.age}/${s.lifespan.max}</strong></div>`;

    // 实时生命线进度条（已并入左上角属性条网格，桌面/手机双端同步更新！）
    const ageVal = typeof s.ageExact === "number" ? s.ageExact : s.age;
    const lifePct = Math.min(100, Math.max(1, Math.round((ageVal / Math.max(1, s.lifespan.max)) * 100)));
    const lifeCls = "bar-fill ll-fill" + (lifePct >= 85 ? " danger" : lifePct >= 65 ? " warn" : "");
    const lifeTxt = `${ageVal.toFixed(1)}/${s.lifespan.max}`;
    const spd = s.lifeSpeed ?? 1;
    const spdTxt = spd === 0 ? "⏸" : `${spd}×▶`;
    ["hud-life-fill", "mob-life-fill"].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.style.width = `${lifePct}%`; el.className = lifeCls; }
    });
    ["hud-life-val", "mob-life-val"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = lifeTxt;
    });
    ["btn-life-speed", "btn-mob-life-speed"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = spdTxt;
    });

    // 同步左侧导航【洞府 / 道场 / 仙府 / 神国】称呼
    const estateBtnText = document.querySelector('.scene-tab[data-scene="estate"] .tab-text');
    if (estateBtnText) estateBtnText.textContent = BMYL.Constants.getAbodeName(s.level);

    const seaEl = document.getElementById("hud-season");
    seaEl.textContent = season.name; seaEl.className = `season-seal ${season.cls}`;
    document.getElementById("hud-date").textContent = `入道 ${BMYL.Constants.fmtTime(s.time.totalDays)}`;
    document.getElementById("hud-tide").textContent = s.world.tide;
    document.getElementById("hud-location").textContent = loc.name;
    document.getElementById("hud-age").textContent = `${s.age}/${s.lifespan.max}岁`;
    document.getElementById("hud-ap").textContent = `${fmt(s.ap)}/${fmt(s.apMax)}`;
    const apBtn = document.getElementById("btn-ap-info");
    if (apBtn) {
      const apRatio = s.apMax > 0 ? s.ap / s.apMax : 0;
      apBtn.classList.toggle("empty", s.ap < 10);
      apBtn.classList.toggle("low", s.ap >= 10 && apRatio < 0.25);
    }

    document.getElementById("hud-resources").innerHTML = `
      <span class="res-chip" title="${curName}">${BMYL.Icons.small("stone")}<span class="rv">${fmt(s.stones)}</span></span>
      <span class="res-chip" title="道源（本源精粹）">${BMYL.Icons.small("ess")}<span class="rv">${fmt(s.ess)}</span></span>
      <span class="res-chip" title="财露值/盯梢度（高了招截杀）">${BMYL.Icons.small("wish")}<span class="rv" style="color:${(s.exposure || 0) >= 60 ? "var(--cinnabar-bright)" : "inherit"};">${s.exposure || 0}</span></span>
      <span class="res-chip" title="太清炉灰">${BMYL.Icons.small("ash")}<span class="rv">${fmt(s.items["HUI-01"] || 0)}</span></span>`;
  },

  renderBottomDock() {
    const s = this.state;
    const dock = document.getElementById("action-dock");
    // 已解锁排在前面，未解锁带锁排后面
    const acts = BMYL.Constants.ACTIONS.slice().sort((a, b) =>
      Number(BMYL.State.isUnlocked(s, b.unlockKey)) - Number(BMYL.State.isUnlocked(s, a.unlockKey))
    );
    dock.innerHTML = acts.map(a => {
      const unlocked = BMYL.State.isUnlocked(s, a.unlockKey);
      const lowAp = unlocked && a.ap > 0 && s.ap < a.ap;
      const cls = `action-card${!unlocked ? " locked-act" : ""}${lowAp ? " low-ap" : ""}${unlocked && a.key === "rest" ? " rest-act" : ""}`;
      const subTxt = !unlocked ? "待解锁" : lowAp ? `需${a.ap}精力` : a.sub;
      return `<button class="${cls}" data-do-act="${a.key}">
        ${BMYL.Icons.small(a.icon)}
        <strong>${unlocked ? a.name : `🔒 ${a.name}`}</strong>
        <small>${subTxt}</small>
      </button>`;
    }).join("");
    dock.querySelectorAll("[data-do-act]").forEach(btn =>
      btn.addEventListener("click", () => this.doAction(btn.dataset.doAct))
    );
  },

  toast(msg, cls = "") {
    const host = document.getElementById("toast-container");
    if (!host) return;
    while (host.children.length >= 2) {
      host.firstElementChild.remove();
    }
    const el = document.createElement("div");
    el.className = `toast ${cls}`;
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  }
};

document.addEventListener("DOMContentLoaded", () => BMYL.App.init());
