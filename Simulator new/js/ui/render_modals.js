/* 卷轴弹窗集合：旬末事件 / 奇遇 / 道试 / 人物六维三账 / 储物 / 图鉴 / 传记导出 / 三结局 / 死后五路 */
window.BMYL = window.BMYL || {};

BMYL.RenderModals = {
  open(html, wide = false) {
    const bd = document.getElementById("modal-backdrop");
    const box = document.getElementById("modal-container");
    box.className = "modal-scroll" + (wide ? " wide" : "");
    box.innerHTML = html;
    bd.classList.remove("hidden");
    const closeBtn = box.querySelector("[data-close-modal]");
    if (closeBtn) closeBtn.addEventListener("click", () => this.close());
  },

  close() {
    document.getElementById("modal-backdrop").classList.add("hidden");
  },

  openSimpleScroll(app, title, text) {
    this.open(`
      <div class="modal-head"><h3>${title}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body"><div class="modal-story-text">${text}</div></div>
      <div class="modal-foot"><button class="jade-btn primary" data-close-modal>知晓</button></div>
    `);
  },

  // 旬末事件选择弹窗
  openEvent(app, evt) {
    this.open(`
      <div class="modal-head"><h3>◈ ${evt.title}</h3><span class="tag-pill gold">${evt.tier}</span></div>
      <div class="modal-body">
        <div class="modal-story-text">${evt.text}</div>
        <div class="modal-choices">
          ${evt.options.map((op, i) => `
            <button class="event-choice-btn" data-opt-idx="${i}">
              <strong>${op.text}</strong>
              <small>${op.tag || ""}</small>
            </button>`).join("")}
        </div>
      </div>`);
    document.querySelectorAll("[data-opt-idx]").forEach(btn => {
      btn.addEventListener("click", () => {
        const op = evt.options[+btn.dataset.optIdx];
        const notes = BMYL.Turn.applyEffect(app.state, op.eff);
        BMYL.State.addLog(app.state, `【${evt.title}】选「${op.text}」：${notes.join("，") || "平静无事"}`, "good");
        BMYL.State.save(app.state);
        this.close();
        app.renderAll();
      });
    });
  },

  // 奇遇弹窗
  openEncounter(app, enc) {
    this.open(`
      <div class="modal-head"><h3>✦ 奇遇 · ${enc.name}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="modal-story-text">${enc.text}</div>
        <div class="tag-pill ember" style="align-self:flex-start;">代价/契机：${enc.cost}</div>
      </div>
      <div class="modal-foot"><button class="jade-btn primary" data-close-modal>收下机缘</button></div>`);
  },

  // 第7章小满分支
  openXiaomanBranch(app) {
    this.open(`
      <div class="modal-head"><h3>◈ 九转丹灵 · 小满</h3></div>
      <div class="modal-body">
        <div class="modal-story-text">地火窟尽头，一团由九转孕灵丹化形而成的小女孩蜷缩在炉灰旁，手里还攥着半块灵谷糕。\n她看着你小声问：“……你是来把我吃掉的吗？”</div>
        <div class="modal-choices">
          <button class="event-choice-btn" id="xm-save"><strong>护她入炉中庐（推荐）</strong><small>小满驻守丹房降丹渣、全队回春</small></button>
          <button class="event-choice-btn" id="xm-eat"><strong>吞噬九转丹核</strong><small>永久承载+8%、气血灵力上限+8%（业力+3）</small></button>
        </div>
      </div>`);
    document.getElementById("xm-save").addEventListener("click", () => {
      app.state.xiaoman = "saved";
      if (!app.state.pets.includes("LT-01")) app.state.pets.push("LT-01");
      app.state.daoHeart.护 += 0.5;
      app.state.karma.merit += 3;
      BMYL.State.recordChronicle(app.state, "抉择", "护下九转丹灵小满，收留于炉中庐丹房。");
      this.close(); app.renderAll();
    });
    document.getElementById("xm-eat").addEventListener("click", () => {
      app.state.xiaoman = "consumed";
      app.state.body.丹田 += 12;
      app.state.body.筋骨 += 10;
      app.state.karma.debt += 3;
      BMYL.State.recordChronicle(app.state, "抉择", "吞服九转丹核，修为承载暴涨，但炉中少了一碗热糕。");
      this.close(); app.renderAll();
    });
  },

  // 道试突破弹窗
  openTrial(app, trialKey) {
    const t = BMYL.Story.TRIALS[trialKey];
    if (!t) return;
    const s = app.state;
    const hasPill = (s.items[t.pill] || 0) > 0;
    const pillInfo = BMYL.Catalog.items[t.pill];
    const rate = s.mode === "canon" ? 100 : Math.min(99, 55 + (hasPill ? 30 : 0) + s.companions.length * 4);
    this.open(`
      <div class="modal-head"><h3>◈ 道试 · ${t.name}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="modal-story-text">${t.desc}</div>
        <div class="stat-kv-grid">
          <div class="stat-kv"><small>目标境界</small><strong>${t.targetRealm}</strong></div>
          <div class="stat-kv"><small>破境丹</small><strong>${pillInfo ? pillInfo.name : t.pill} (${hasPill ? "已备" : "缺"})</strong></div>
          <div class="stat-kv"><small>预估成功率</small><strong style="color:var(--jade-bright);">${rate}%</strong></div>
        </div>
      </div>
      <div class="modal-foot">
        <button class="jade-btn" data-close-modal>再整备</button>
        <button class="jade-btn primary" id="btn-confirm-trial">引火冲关！</button>
      </div>`);
    document.getElementById("btn-confirm-trial").addEventListener("click", () => {
      const res = BMYL.Turn.attemptTrial(s, trialKey);
      this.close();
      app.toast(res.msg, res.passed ? "good" : "bad");
      if (res.passed) BMYL.VFX.burst(window.innerWidth * 0.5, window.innerHeight * 0.4, "255,217,130", 36);
      app.renderAll();
    });
  },

  // 人物三账六维面板
  openCharSheet(app) {
    const s = app.state;
    const st = BMYL.Math.calcStats(s);
    const band = BMYL.Math.getAgeBand(s.age, s.lifespan.max);
    const spd = BMYL.Math.calcCultSpeed(s, false);
    this.open(`
      <div class="modal-head"><h3>◈ ${s.name} · 人身炉鼎三账面板</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <span class="tag-pill gold">${BMYL.Math.getRealmLabel(s.level)}</span>
          <span class="tag-pill cyan">灵根：${s.root.name}（${s.root.attrs.join("/") || "无脉"}）</span>
          <span class="tag-pill jade">体质：${s.constitution}</span>
          <span class="tag-pill">寿元 ${s.age}/${s.lifespan.max}（${band.name}）</span>
          <span class="tag-pill ember">修速 ${spd.value}/旬${spd.capped ? "（容量封顶）" : ""}</span>
        </div>
        <div class="stat-kv-grid" style="grid-template-columns:repeat(6,1fr);">
          <div class="stat-kv"><small>力(出力)</small><strong>${st.li}</strong></div>
          <div class="stat-kv"><small>御(外防)</small><strong>${st.yu}</strong></div>
          <div class="stat-kv"><small>载(承载)</small><strong>${st.zai}</strong></div>
          <div class="stat-kv"><small>速(身法)</small><strong>${st.su}</strong></div>
          <div class="stat-kv"><small>识(神识)</small><strong>${st.shi}</strong></div>
          <div class="stat-kv"><small>悟(悟性)</small><strong>${st.wu}</strong></div>
        </div>
        <div class="stat-kv-grid" style="grid-template-columns:repeat(4,1fr);">
          <div class="stat-kv"><small>筋骨(炉壁)</small><strong>${s.body.筋骨}</strong></div>
          <div class="stat-kv"><small>经脉(管道)</small><strong>${s.body.经脉}</strong></div>
          <div class="stat-kv"><small>丹田(炉膛)</small><strong>${s.body.丹田}</strong></div>
          <div class="stat-kv"><small>神魂(炉盖)</small><strong>${s.body.神魂}</strong></div>
        </div>
        <div class="modal-story-text" style="font-size:12px;">
          主修功法：${s.techName}（转化系数 ${s.techConv}）\n出身：${s.originName} ｜ 开局引子：${s.hookName}\n丹毒：${s.status.pillToxin.toFixed(1)}/3 ｜ 心魔：${s.status.heartDemon} ｜ 心情：${s.status.mood}\n承载负荷：${s.load}/${st.safeLoad}（${st.loadPct}% · ${st.loadLabel}）
        </div>
      </div>`, true);
  },

  // 储物囊
  openBag(app) {
    const s = app.state;
    const entries = Object.entries(s.items).filter(([, q]) => q > 0);
    this.open(`
      <div class="modal-head"><h3>◈ 储物囊 · 丹药与材料</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        ${entries.length ? entries.map(([id, q]) => {
          const info = BMYL.Catalog.items[id];
          if (!info) return "";
          return `<div class="item-card-row">
            <div><strong>${info.name} <span class="tag-pill">×${q}</span></strong><small>${info.desc}</small></div>
            <div style="display:flex;gap:6px;">
              ${info.effect ? `<button class="jade-btn sm primary" data-use-item="${id}">服用</button>` : ""}
              ${info.cat !== "ash" ? `<button class="jade-btn sm" data-bag-salvage="${id}">炉解</button>` : ""}
            </div>
          </div>`;
        }).join("") : `<p style="color:var(--text-dim);">囊中空空如也。</p>`}
      </div>`, true);

    document.querySelectorAll("[data-use-item]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.useItem(s, b.dataset.useItem);
      app.toast(res.msg, res.ok ? "good" : "bad");
      this.openBag(app);
      app.renderAll();
    }));
    document.querySelectorAll("[data-bag-salvage]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.salvageItem(s, b.dataset.bagSalvage);
      app.toast(res.msg, res.ok ? "good" : "bad");
      this.openBag(app);
      app.renderAll();
    }));
  },

  // 万宝图鉴（百炉谱 / 焰谱图录）
  openCatalog() {
    this.open(`
      <div class="modal-head"><h3>◈ 万宝图鉴 · 《百炉谱》与《焰谱图录》</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <strong style="color:var(--gold-bright);font-family:var(--font-title);">《百炉谱》十二炉</strong>
        <div class="party-grid">${BMYL.Catalog.FURNACE_BOOK.map(f => `<div class="party-card"><strong>${f.name}</strong><small class="tag-pill">${f.tier} · ${f.owner}</small><small style="color:var(--text-sub);">${f.desc}</small></div>`).join("")}</div>
        <strong style="color:var(--gold-bright);font-family:var(--font-title);margin-top:8px;">《焰谱图录》七奇焰 + 五源火</strong>
        <div class="party-grid">${BMYL.Catalog.FLAMES.map(f => `<div class="party-card"><strong>${f.name}</strong><small class="tag-pill ember">${f.kind}</small><small style="color:var(--text-sub);">${f.desc}</small></div>`).join("")}</div>
      </div>`, true);
  },

  // 仙途传记 & 小说大纲导出
  openChronicle(app) {
    const md = BMYL.Chronicle.generateMarkdown(app.state);
    this.open(`
      <div class="modal-head"><h3>◈ 仙途传记 · 导出小说卷纲</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <p style="font-size:12px;color:var(--text-sub);">模拟器日志自动汇整为 Markdown 人物传记与章节大纲，可直接用于《百脉一炉》小说写作与回溯。</p>
        <pre class="chronicle-pre" id="chronicle-md-pre">${md.replace(/</g, "&lt;")}</pre>
      </div>
      <div class="modal-foot">
        <button class="jade-btn" id="btn-copy-md">复制 Markdown</button>
        <button class="jade-btn primary" id="btn-dl-md">下载 .md 传记</button>
      </div>`, true);
    document.getElementById("btn-copy-md").addEventListener("click", () => {
      navigator.clipboard?.writeText(md).catch(() => {});
      app.toast("已复制到剪贴板！", "good");
    });
    document.getElementById("btn-dl-md").addEventListener("click", () => BMYL.Chronicle.download(app.state));
  },

  // 终局三选一（续灯 / 断梯 / 共炉）
  openEndingChoice(app) {
    const s = app.state;
    const canGonglu = s.spirits.length >= 4 && s.companions.length >= 4;
    this.open(`
      <div class="modal-head"><h3>◈ 万炉同燃 · 终局抉择</h3></div>
      <div class="modal-body">
        <div class="modal-story-text">无相消散，归墟寂静。三道火光悬于你的掌心——从此以后，这一方天地的灵机，该往哪里流？</div>
        <div class="modal-choices">
          <button class="event-choice-btn" data-end="xudeng"><strong>修补升仙台 · 续灯</strong><small>减半抽灵，新约并立</small></button>
          <button class="event-choice-btn" data-end="duanti"><strong>摧毁升仙台 · 断梯</strong><small>四界隔绝，各自点灯</small></button>
          <button class="event-choice-btn" data-end="gonglu" ${canGonglu ? "" : "disabled"}><strong>把炉火分给万家 · 共炉（真结局）</strong><small>${canGonglu ? "四灵四心齐聚，万炉同燃！" : "需四灵与四同伴齐备"}</small></button>
        </div>
      </div>`);
    document.querySelectorAll("[data-end]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.end;
        const end = BMYL.Story.ENDINGS[key];
        s.ended = true;
        s.endingKey = key;
        s.sect.tierKey = "alliance";
        BMYL.State.recordChronicle(s, "终局", `达成结局【${end.name}】：${end.tag}`);
        BMYL.State.saveLegacy({ name: s.name, stones: s.stones, ess: s.ess, ending: end.name });
        BMYL.State.save(s);
        BMYL.Audio.breakthrough();
        this.open(`
          <div class="modal-head"><h3>✦ 终局 · ${end.name}</h3></div>
          <div class="modal-body"><div class="modal-story-text">${end.text}</div></div>
          <div class="modal-foot">
            <button class="jade-btn" id="btn-end-chr">导出此生传记</button>
            <button class="jade-btn primary" id="btn-end-title">返回封面（已留传承）</button>
          </div>`, true);
        document.getElementById("btn-end-chr").addEventListener("click", () => this.openChronicle(app));
        document.getElementById("btn-end-title").addEventListener("click", () => { this.close(); app.showScreen("title"); });
      });
    });
  },

  // 沙盒坐化 / 死后五路
  openDeath(app) {
    const s = app.state;
    this.open(`
      <div class="modal-head"><h3>◈ 大限已至 · 死后五路</h3></div>
      <div class="modal-body">
        <div class="modal-story-text">${s.name}寿至 ${s.age} 岁，炉火将熄。这一生已写入传记，你可以择一条后路留予来世：</div>
        <div class="modal-choices">
          <button class="event-choice-btn" data-after="转世重修"><strong>转世轮回 · 开启新周目</strong><small>留下两成灵石/源质与悟性+3遗泽</small></button>
          <button class="event-choice-btn" data-after="遗泽传承"><strong>遗泽传承 · 留给后人</strong><small>道统长存，保存此生传记</small></button>
        </div>
      </div>`);
    document.querySelectorAll("[data-after]").forEach(b => b.addEventListener("click", () => {
      BMYL.State.saveLegacy({ name: s.name, stones: s.stones, ess: s.ess, ending: b.dataset.after });
      this.close();
      app.showScreen("title");
    }));
  },

  openLoreOverview() {
    this.open(`
      <div class="modal-head"><h3>◈ 《百脉一炉》核心体系速览</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="modal-story-text">1. 两大法则：灵机守恒（产出 ≤ 投入 + 地脉补给，废料入账，回收 &lt; 100%）× 人身炉鼎（筋骨炉壁/经脉管道/丹田炉膛/神魂炉盖）。
2. 双模式：正典剧本（沈渡 25 章 Lv1–60 三结局）× 同世沙盒（凡人 Lv0 十步创角，真实寿元与传承）。
3. 八封百炼炉：丹(必极)、田(回元灰)、护(三足炉天)、录(照影录招)、解(归墟回收)、庐(炉中洞府)、镇(界钉)、归(万炉同燃)。
4. 灵台视界战斗：明牌意图、破绽槽、五行相克、伤害三分判定（未破防/破防边缘/击穿）、炉火与同心合契。
5. 小说×游戏闭环：点击右上角【传】随时把此生年表导出为 Markdown 传记与章节大纲！</div>
      </div>
      <div class="modal-foot"><button class="jade-btn primary" data-close-modal>明了</button></div>`);
  }
};
