/* 卷轴弹窗集合 v2.0：☰菜单 / 设置 / 4列格子化背包 / 九境90级修士卡 / 精力说明 / 快进 / 剧情回放 / 结局 */
window.BMYL = window.BMYL || {};

BMYL.RenderModals = {
  bagFilter: "all",

  open(html, wide = false) {
    const bd = document.getElementById("modal-backdrop");
    const box = document.getElementById("modal-container");
    box.className = "modal-scroll" + (wide ? " wide" : "");
    box.innerHTML = html;
    bd.classList.remove("hidden");
    box.querySelectorAll("[data-close-modal]").forEach(el => el.addEventListener("click", () => this.close()));
  },

  close() { document.getElementById("modal-backdrop").classList.add("hidden"); },

  openSimpleScroll(app, title, text) {
    this.open(`
      <div class="modal-head"><h3>${title}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body"><div class="modal-story-text">${text}</div></div>
      <div class="modal-foot"><button class="jade-btn primary" data-close-modal>知晓</button></div>`);
  },

  // ☰ 菜单（收拢存档/读档/设置/传记/图鉴/回放/回标题，解决顶栏拥挤遮挡！）
  openMenu(app) {
    this.open(`
      <div class="modal-head"><h3>☰ 菜单</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="card-grid-2">
          <button class="event-choice-btn" id="m-bag"><strong>🎒 储物囊</strong><small>4列格子</small></button>
          <button class="event-choice-btn" id="m-char"><strong>🧬 修士面板</strong><small>九境90级</small></button>
          <button class="event-choice-btn" id="m-replay"><strong>🎬 剧情回放</strong><small>已看${app.state.seenScenes.length}段</small></button>
          <button class="event-choice-btn" id="m-chr"><strong>📖 传记导出</strong><small>小说卷纲</small></button>
          <button class="event-choice-btn" id="m-cat"><strong>📚 万宝图鉴</strong><small>炉谱/焰谱</small></button>
          <button class="event-choice-btn" id="m-save"><strong>💾 手动存档</strong><small>写本地</small></button>
          <button class="event-choice-btn" id="m-set"><strong>⚙️ 游戏设置</strong><small>文字速度</small></button>
          <button class="event-choice-btn" id="m-title"><strong>🏠 返回标题</strong><small>保留存档</small></button>
        </div>
      </div>`);
    document.getElementById("m-bag").addEventListener("click", () => this.openBag(app));
    document.getElementById("m-char").addEventListener("click", () => this.openCharSheet(app));
    document.getElementById("m-replay").addEventListener("click", () => this.openReplayMenu(app));
    document.getElementById("m-chr").addEventListener("click", () => this.openChronicle(app));
    document.getElementById("m-cat").addEventListener("click", () => this.openCatalog());
    document.getElementById("m-save").addEventListener("click", () => { BMYL.State.save(app.state, true); app.toast("已存档", "good"); this.close(); });
    document.getElementById("m-set").addEventListener("click", () => this.openSettings(app));
    document.getElementById("m-title").addEventListener("click", () => { BMYL.State.save(app.state, true); this.close(); app.showScreen("title"); });
  },

  openSettings(app) {
    const cfg = BMYL.State.getSettings();
    this.open(`
      <div class="modal-head"><h3>⚙️ 游戏设置</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="item-card-row">
          <div><strong>剧情打字机速度</strong><small>控制一句一屏小说的文字显示速度</small></div>
          <div style="display:flex;gap:4px;">
            ${[["instant","瞬显"],["fast","快"],["medium","中"],["slow","慢"]].map(([k,n]) =>
              `<button class="jade-btn sm ${cfg.textSpeed === k ? "primary" : ""}" data-spd="${k}">${n}</button>`
            ).join("")}
          </div>
        </div>
        <div class="item-card-row">
          <div><strong>自动存档</strong><small>每次行动与剧情结束自动写入本机</small></div>
          <button class="jade-btn sm ${cfg.autoSave ? "jade" : ""}" id="btn-set-auto">${cfg.autoSave ? "已开启" : "已关闭"}</button>
        </div>
        <div class="item-card-row">
          <div><strong>雅乐与音效</strong><small>程序化五声音阶古钟与战斗音效</small></div>
          <button class="jade-btn sm" id="btn-set-audio">${BMYL.Audio.enabled ? "开启中" : "已静音"}</button>
        </div>
      </div>
      <div class="modal-foot"><button class="jade-btn primary" data-close-modal>返回</button></div>`);
    document.querySelectorAll("[data-spd]").forEach(b => b.addEventListener("click", () => {
      cfg.textSpeed = b.dataset.spd; BMYL.State.saveSettings(cfg); this.openSettings(app);
    }));
    document.getElementById("btn-set-auto").addEventListener("click", () => {
      cfg.autoSave = !cfg.autoSave; BMYL.State.saveSettings(cfg); this.openSettings(app);
    });
    document.getElementById("btn-set-audio").addEventListener("click", () => {
      BMYL.Audio.toggle(); this.openSettings(app);
    });
  },

  openApInfo() {
    this.openSimpleScroll(null, "🔋 精力规则说明",
      "· 每次周期为 **10 天**（1 年 = 120 天，1 季 = 30 天）。\n· 每 10 天自动恢复 **2 点精力**（2/2）。\n· 采药、休整、修炼、历练、淬体、夜话、温炉等行动各耗 **1 点精力**。\n· 精力用完自动推进 10 天并结算药圃生长、节气、洞府账本与周期事件。\n· 炼丹、炉铸、炉解、背包使用物品均**不消耗精力**！"
    );
  },

  openSkipMenu(app) {
    this.open(`
      <div class="modal-head"><h3>⏩ 快进时间（遇抉择停下）</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <p style="font-size:12px;color:var(--text-sub);">按天/年快进（1年=120天），药圃自动生长、洞府自动结算；不白给修为，遇到周期事件或大限自动停下。</p>
        <div class="card-grid-2">
          ${[[10,"10 天"],[30,"30 天（1季）"],[120,"120 天（1年）"],[360,"360 天（3年）"]].map(([d, label]) =>
            `<button class="event-choice-btn" data-skip="${d}"><strong>快进 ${label}</strong><small>药圃同步生长</small></button>`
          ).join("")}
        </div>
      </div>`);
    document.querySelectorAll("[data-skip]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.advanceDays(app.state, +b.dataset.skip, true);
      this.close();
      app.renderAll();
      if (res.followup && res.followup.kind === "event") this.openEvent(app, res.followup.data);
      else if (res.followup && res.followup.kind === "death") this.openDeath(app);
      else app.toast(`已快进至入道 ${BMYL.Constants.fmtTime(app.state.time.totalDays)}`, "good");
    }));
  },

  openReplayMenu(app) {
    const entries = Object.entries(BMYL.Dialogue.SCENES);
    this.open(`
      <div class="modal-head"><h3>🎬 剧情回放（像看小说一样重温）</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="card-grid-2">
          ${entries.map(([k, sc]) => {
            const seen = app.state.seenScenes.includes(k);
            return `<button class="event-choice-btn" data-replay="${k}" style="opacity:${seen ? 1 : 0.65};">
              <strong>${sc.title}</strong><small>${seen ? "已阅" : "试看"} · ${sc.lines.length}句</small>
            </button>`;
          }).join("")}
        </div>
      </div>`, true);
    document.querySelectorAll("[data-replay]").forEach(b => b.addEventListener("click", () => {
      this.close();
      BMYL.RenderStory.play(app, b.dataset.replay);
    }));
  },

  // 4 列格子化背包（需求 09）
  openBag(app) {
    const s = app.state;
    const f = this.bagFilter;
    const cats = [["all","全部"],["pill","丹药"],["herb","灵草"],["ash","回元灰"],["talisman","灵符"],["other","其他"]];
    const icoMap = { pill: "💊", herb: "🌿", ash: "⚱️", talisman: "📜", food: "🍵", mat: "🪨" };
    const entries = Object.entries(s.items).filter(([, q]) => q > 0).map(([id, q]) => ({ id, q, info: BMYL.Catalog.items[id] }))
      .filter(x => x.info && (f === "all" || x.info.cat === f || (f === "other" && !["pill","herb","ash","talisman"].includes(x.info.cat))));

    const minCells = 12;
    const blanks = Math.max(0, minCells - entries.length);

    this.open(`
      <div class="modal-head"><h3>🎒 储物囊</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="filter-pills">
          ${cats.map(([k, n]) => `<button class="filter-pill ${f === k ? "active" : ""}" data-bfilt="${k}">${n}</button>`).join("")}
        </div>
        <div class="bag-grid">
          ${entries.map(({ id, q, info }) => `
            <div class="bag-cell t${info.tier || 1}" data-bag-detail="${id}">
              <span class="bc-tier">${info.tier || 1}阶</span>
              <span class="bc-ico">${icoMap[info.cat] || "📦"}</span>
              <span class="bc-name">${info.name}</span>
              <span class="bc-qty">×${q}</span>
            </div>`).join("")}
          ${Array.from({ length: blanks }, () => `<div class="bag-cell empty"></div>`).join("")}
        </div>
      </div>`, true);

    document.querySelectorAll("[data-bfilt]").forEach(b => b.addEventListener("click", () => {
      this.bagFilter = b.dataset.bfilt; this.openBag(app);
    }));
    document.querySelectorAll("[data-bag-detail]").forEach(el => el.addEventListener("click", () => {
      const id = el.dataset.bagDetail;
      const info = BMYL.Catalog.items[id];
      const q = s.items[id] || 0;
      this.open(`
        <div class="modal-head"><h3>${icoMap[info.cat] || "📦"} ${info.name}</h3><button class="modal-close" data-close-modal>×</button></div>
        <div class="modal-body">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <span class="tag-pill gold">${info.tier || 1}阶/转</span>
            <span class="tag-pill cyan">当量 ${info.eq}</span>
            <span class="tag-pill jade">持有 ×${q}</span>
          </div>
          <div class="modal-story-text">${info.desc}</div>
        </div>
        <div class="modal-foot">
          <button class="jade-btn" id="bd-back">返回背包</button>
          ${info.cat !== "ash" ? `<button class="jade-btn" id="bd-salv">炉解×1</button>` : ""}
          ${info.effect ? `<button class="jade-btn primary" id="bd-use">服用×1</button>` : ""}
        </div>`);
      document.getElementById("bd-back").addEventListener("click", () => this.openBag(app));
      document.getElementById("bd-salv")?.addEventListener("click", () => {
        const res = BMYL.Turn.salvageItem(s, id); app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openBag(app);
      });
      document.getElementById("bd-use")?.addEventListener("click", () => {
        const res = BMYL.Turn.useItem(s, id); app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openBag(app);
      });
    }));
  },

  // 修士面板 + 完整九境 90 级阶梯（需求 06 & 08）
  openCharSheet(app) {
    const s = app.state;
    const st = BMYL.Math.calcStats(s);
    const band = BMYL.Math.getAgeBand(s.age, s.lifespan.max);
    this.open(`
      <div class="modal-head"><h3>🧬 ${s.name} · 修士面板（${s.level}/90 级）</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <span class="tag-pill gold">${BMYL.Math.getRealmLabel(s.level)}</span>
          <span class="tag-pill cyan">${s.root.name}</span>
          <span class="tag-pill jade">${s.constitution}</span>
          <span class="tag-pill">${s.age}/${s.lifespan.max}岁（${band.name}）</span>
          <span class="tag-pill ember">丹毒 ${s.status.pillToxin.toFixed(1)}/3</span>
        </div>
        <div class="stat-kv-grid" style="grid-template-columns:repeat(6,1fr);">
          <div class="stat-kv"><small>力</small><strong>${st.li}</strong></div>
          <div class="stat-kv"><small>御</small><strong>${st.yu}</strong></div>
          <div class="stat-kv"><small>载</small><strong>${st.zai}</strong></div>
          <div class="stat-kv"><small>速</small><strong>${st.su}</strong></div>
          <div class="stat-kv"><small>识</small><strong>${st.shi}</strong></div>
          <div class="stat-kv"><small>悟</small><strong>${st.wu}</strong></div>
        </div>
        <strong style="font-family:var(--font-title);color:var(--gold-bright);">◈ 标准九境阶梯（每境 10 级，共 90 级）</strong>
        <div class="party-grid" style="grid-template-columns:repeat(auto-fill,minmax(125px,1fr));gap:6px;">
          ${BMYL.Constants.REALMS.filter(r => r.minLv > 0).map(r => {
            const cur = s.level >= r.minLv && s.level <= r.maxLv;
            const past = s.level > r.maxLv;
            return `<div class="stat-kv" style="border-color:${cur ? "var(--gold-bright)" : past ? "var(--jade)" : "rgba(198,158,88,0.2)"};opacity:${cur || past ? 1 : 0.55};">
              <strong style="color:${cur ? "var(--gold-bright)" : past ? "var(--jade-bright)" : "var(--text-sub)"};">${r.name}</strong>
              <small>Lv${r.minLv}–${r.maxLv} · ${r.lifespan}岁</small>
            </div>`;
          }).join("")}
        </div>
      </div>`, true);
  },

  openEvent(app, evt) {
    this.open(`
      <div class="modal-head"><h3>◈ ${evt.title}</h3><span class="tag-pill gold">${evt.tier}</span></div>
      <div class="modal-body">
        <div class="modal-story-text">${evt.text}</div>
        <div class="modal-choices">
          ${evt.options.map((op, i) => `<button class="event-choice-btn" data-opt-idx="${i}"><strong>${op.text}</strong><small>${op.tag || ""}</small></button>`).join("")}
        </div>
      </div>`);
    document.querySelectorAll("[data-opt-idx]").forEach(btn => btn.addEventListener("click", () => {
      const op = evt.options[+btn.dataset.optIdx];
      const notes = BMYL.Turn.applyEffect(app.state, op.eff);
      BMYL.State.addLog(app.state, `【${evt.title}】${notes.join("，") || "平静无事"}`, "good");
      BMYL.State.save(app.state); this.close(); app.renderAll();
    }));
  },

  openEncounter(app, enc) {
    this.open(`
      <div class="modal-head"><h3>✦ 奇遇 · ${enc.name}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body"><div class="modal-story-text">${enc.text}</div><div class="tag-pill ember" style="width:fit-content;">代价/契机：${enc.cost}</div></div>
      <div class="modal-foot"><button class="jade-btn primary" data-close-modal>收下机缘</button></div>`);
  },

  openTrial(app, trialKey) {
    const t = BMYL.Story.TRIALS[trialKey]; if (!t) return;
    const s = app.state;
    const hasPill = (s.items[t.pill] || 0) > 0;
    const rate = s.mode === "canon" ? 100 : Math.min(99, 55 + (hasPill ? 30 : 0) + s.companions.length * 4);
    this.open(`
      <div class="modal-head"><h3>◈ 道试 · ${t.name}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="modal-story-text">${t.desc}</div>
        <div class="stat-kv-grid">
          <div class="stat-kv"><small>目标境界</small><strong>${t.targetRealm}</strong></div>
          <div class="stat-kv"><small>破境丹</small><strong>${hasPill ? "已备" : "缺"}</strong></div>
          <div class="stat-kv"><small>成功率</small><strong style="color:var(--jade-bright);">${rate}%</strong></div>
        </div>
      </div>
      <div class="modal-foot">
        <button class="jade-btn" data-close-modal>再整备</button>
        <button class="jade-btn primary" id="btn-confirm-trial">引火冲关！</button>
      </div>`);
    document.getElementById("btn-confirm-trial").addEventListener("click", () => {
      const res = BMYL.Turn.attemptTrial(s, trialKey);
      this.close(); app.toast(res.msg, res.passed ? "good" : "bad"); app.renderAll();
    });
  },

  openCatalog() {
    this.open(`
      <div class="modal-head"><h3>📚 万宝图鉴</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <strong style="color:var(--gold-bright);">《百炉谱》十二炉</strong>
        <div class="party-grid">${BMYL.Catalog.FURNACE_BOOK.map(f => `<div class="party-card"><strong>${f.name}</strong><small class="tag-pill">${f.tier}</small><small style="color:var(--text-sub);">${f.desc}</small></div>`).join("")}</div>
        <strong style="color:var(--gold-bright);margin-top:6px;">《焰谱图录》七奇焰 + 五源火</strong>
        <div class="party-grid">${BMYL.Catalog.FLAMES.map(f => `<div class="party-card"><strong>${f.name}</strong><small class="tag-pill ember">${f.kind}</small><small style="color:var(--text-sub);">${f.desc}</small></div>`).join("")}</div>
      </div>`, true);
  },

  openChronicle(app) {
    const md = BMYL.Chronicle.generateMarkdown(app.state);
    this.open(`
      <div class="modal-head"><h3>📖 仙途传记 · 导出小说卷纲</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body"><pre class="chronicle-pre">${md.replace(/</g, "&lt;")}</pre></div>
      <div class="modal-foot">
        <button class="jade-btn" id="btn-copy-md">复制 Markdown</button>
        <button class="jade-btn primary" id="btn-dl-md">下载 .md</button>
      </div>`, true);
    document.getElementById("btn-copy-md").addEventListener("click", () => { navigator.clipboard?.writeText(md).catch(() => {}); app.toast("已复制", "good"); });
    document.getElementById("btn-dl-md").addEventListener("click", () => BMYL.Chronicle.download(app.state));
  },

  openEndingChoice(app) {
    const s = app.state;
    const canGonglu = s.spirits.length >= 4 && s.companions.length >= 4;
    this.open(`
      <div class="modal-head"><h3>◈ 万炉同燃 · 终局抉择</h3></div>
      <div class="modal-body">
        <div class="modal-story-text">无相消散，三道火光悬于掌心：</div>
        <div class="modal-choices">
          <button class="event-choice-btn" data-end="xudeng"><strong>修补升仙台 · 续灯</strong><small>减半抽灵</small></button>
          <button class="event-choice-btn" data-end="duanti"><strong>摧毁升仙台 · 断梯</strong><small>四界隔绝</small></button>
          <button class="event-choice-btn" data-end="gonglu" ${canGonglu ? "" : "disabled"}><strong>分火万家 · 共炉（真结局）</strong><small>${canGonglu ? "万炉同燃！" : "需四灵四同伴"}</small></button>
        </div>
      </div>`);
    document.querySelectorAll("[data-end]").forEach(btn => btn.addEventListener("click", () => {
      const end = BMYL.Story.ENDINGS[btn.dataset.end];
      s.ended = true; s.endingKey = btn.dataset.end;
      BMYL.State.saveLegacy({ name: s.name, stones: s.stones, ess: s.ess, ending: end.name });
      BMYL.State.save(s, true); BMYL.Audio.breakthrough();
      this.open(`<div class="modal-head"><h3>✦ 终局 · ${end.name}</h3></div><div class="modal-body"><div class="modal-story-text">${end.text}</div></div><div class="modal-foot"><button class="jade-btn" id="btn-ec">导出传记</button><button class="jade-btn primary" id="btn-et">返回封面</button></div>`, true);
      document.getElementById("btn-ec").addEventListener("click", () => this.openChronicle(app));
      document.getElementById("btn-et").addEventListener("click", () => { this.close(); app.showScreen("title"); });
    }));
  },

  openDeath(app) {
    const s = app.state;
    this.open(`
      <div class="modal-head"><h3>◈ 大限已至</h3></div>
      <div class="modal-body"><div class="modal-story-text">${s.name}寿至 ${s.age} 岁，炉火渐熄。遗泽已留给来世。</div></div>
      <div class="modal-foot"><button class="jade-btn primary" id="btn-d-ok">返回封面</button></div>`);
    document.getElementById("btn-d-ok").addEventListener("click", () => {
      BMYL.State.saveLegacy({ name: s.name, stones: s.stones, ess: s.ess, ending: "坐化" });
      this.close(); app.showScreen("title");
    });
  },

  openLoreOverview() {
    this.openSimpleScroll(null, "关于《炉天问道》v2.0",
      "· 标准九境 × 每境 10 级 = **共 90 级**（炼气→筑基→金丹→元婴→化神→炼虚→合体→大乘→渡劫）。\n· 统一按 **天 / 年** 计（1年 = 120天），每 10 天 **2 点精力**。\n· **像看小说一样玩游戏**：一句一屏打字机剧情、爽文退婚踢炉开局、包袱反转、强敌同步升级、同伴羁绊夜话、剧情随时回放！\n· **电脑宽屏 + 手机竖屏双端自适应**：4列格子背包、2列炼丹/炉铸卡片格、墙角药圃回元灰催熟。\n· **灵机守恒**：一切产出 ≤ 投入 + 地脉补给，丹渣/炉灰入账循环。"
    );
  }
};
