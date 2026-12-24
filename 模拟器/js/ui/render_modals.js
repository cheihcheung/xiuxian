/* 卷轴弹窗集合 v4.0：任务中心 / 人物志44 / 731图鉴 / 灵宠进化 / 多波天劫 / 4列格子背包 / 三界243 级修士卡 */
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

  // 正典创角（支持玩家自定义输入主角姓名 + 快捷模板！）
  openCanonCreator(app) {
    const presets = ["李青风", "陈凡", "陆尘", "苏牧", "江离", "林渊"];
    this.open(`
      <div class="modal-head"><h3>✦ 凝魂入世 · 自定义主角名</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <p style="font-size:12px;color:var(--text-sub);">所有剧情对白、头像首字、战斗战报与小说传记都将自动替换为你的姓名（最多 8 字）。</p>
        <input class="creator-input" id="canon-name-input" value="李青风" maxlength="8" placeholder="请输入你的道号/姓名…" />
        <div class="filter-pills" style="margin-top:8px;">
          ${presets.map(n => `<button class="filter-pill" data-pick-cname="${n}">${n}</button>`).join("")}
        </div>
        <div class="modal-story-text" style="font-size:12px;margin-top:6px;">身份：青云宗 108 号杂役 · 五行杂灵根（废籍无监控）\n开局：验脉退婚 → 怒摔割手激活 → 太上老君残魂苏醒 → 百日交丹之约</div>
      </div>
      <div class="modal-foot">
        <button class="jade-btn" data-close-modal>取消</button>
        <button class="jade-btn primary" id="btn-canon-go">踏入《炉天问道》</button>
      </div>`);
    const inp = document.getElementById("canon-name-input");
    setTimeout(() => inp?.focus(), 60);
    document.querySelectorAll("[data-pick-cname]").forEach(b => b.addEventListener("click", () => {
      if (inp) inp.value = b.dataset.pickCname;
    }));
    const go = () => {
      const name = (inp?.value || "李青风").trim().slice(0, 8) || "李青风";
      app.state = BMYL.State.createCanonState(name);
      BMYL.State.save(app.state, true);
      this.close();
      app.enterGame();
    };
    document.getElementById("btn-canon-go").addEventListener("click", go);
    inp?.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
  },

  // 卷一核心：百日交丹之约双抉择弹窗
  openPactChoice(app) {
    const s = app.state;
    const curName = BMYL.Constants.getCurrencyName(s.level);
    const need = s.pact.targetQty || 10;
    const have = s.items[s.pact.targetItem] || 0;
    this.open(`
      <div class="modal-head"><h3>◈ 百日交丹之约 · 抉择时刻</h3></div>
      <div class="modal-body">
        <div class="modal-story-text">周衍带执事上门逼债，索要 <strong>${need} 枚回春丹</strong>（你当前持有 <strong>${have}</strong> 枚）。\n\n此刻决定青云宗命运，也决定你的财露风险：</div>
        <div class="modal-choices">
          <button class="event-choice-btn" data-pact="face" ${have < need ? "disabled" : ""}><strong>当众拍出丹纹极品狠打脸！</strong><small>耗丹×${need} · 声望+30 · ${curName}+30 · 财露+35（小心截杀！）</small></button>
          <button class="event-choice-btn" data-pact="hide" ${have < need ? "disabled" : ""}><strong>只交上品丹藏拙过关</strong><small>耗丹×${need} · ${curName}+12 · 财露仅+6（稳妥潜伏）</small></button>
          <button class="event-choice-btn" data-pact="pay"><strong>暂缺丹药 · 忍痛赔${curName}保山门</strong><small>赔最多18${curName} · 卧薪尝胆</small></button>
        </div>
      </div>`);
    document.querySelectorAll("[data-pact]").forEach(btn => btn.addEventListener("click", () => {
      const res = BMYL.Turn.resolvePact(s, btn.dataset.pact);
      this.close();
      app.toast(res.msg, res.ok ? "good" : "bad");
      app.renderAll();
      if (res.sceneKey) BMYL.RenderStory.play(app, res.sceneKey);
    }));
  },

  // 三界拍卖行（寄售高价 / 多轮竞价博弈 / 老君暗指捡漏 / 黑吃黑伏笔）
  openAuction(app) {
    const s = app.state;
    const curName = BMYL.Constants.getCurrencyName(s.level);
    const canSellDan = (s.items["DAN-001"] || 0) >= 1;
    const estGross = Math.max(10, Math.round(((BMYL.Catalog.items["DAN-001"] && BMYL.Catalog.items["DAN-001"].eq) || 6) * 2.6 * ((s.alchemistRank || 0) >= 3 ? 1.15 : 1.0)));
    const estFee = Math.max(1, Math.round(estGross * 0.05));
    const estNet = estGross - estFee;
    const bid = s.auctionBid;
    const bidPanel = bid ? `
      <div class="item-card-row" style="border-color:var(--gold-bright);background:rgba(90,56,18,0.28);">
        <div>
          <strong>竞拍中：【${bid.name}】（第 ${bid.round}/${bid.maxRounds} 轮）</strong>
          <small>当前价 <strong style="color:var(--gold-bright);">${bid.curPrice} ${curName}</strong>｜对手：${bid.rival}</small>
        </div>
        <div style="display:flex;gap:6px;">
          <button class="jade-btn sm" id="btn-bid-cancel">放弃</button>
          <button class="jade-btn sm primary" id="btn-bid-raise">加价竞拍</button>
        </div>
      </div>` : "";
    this.open(`
      <div class="modal-head"><h3>◈ 坊市拍卖行 · ${curName} ${s.stones} · 财露 ${s.exposure || 0}%</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        ${bidPanel}
        <div class="item-card-row" style="border-color:rgba(230,179,85,0.5);">
          <div><strong>寄售极品·青芜回春丹</strong><small>预计成交 ${estGross}${curName}｜按规扣 <span style="color:var(--ember);font-weight:700;">5% 居间费 (${estFee})</span>｜实得 <span style="color:var(--gold-bright);font-weight:700;">${estNet}${curName}</span>（财露+16，过高散场触发黑吃黑！）</small></div>
          <button class="jade-btn sm primary" id="btn-auc-sell" ${canSellDan ? "" : "disabled"}>寄售×1</button>
        </div>
        <strong style="color:var(--gold-bright);font-size:13px;">◈ 本期压轴拍品（可开多轮竞价）</strong>
        <div class="card-grid-2">
          ${BMYL.Constants.AUCTION_LOTS.map(l => `
            <div class="craft-card">
              <strong>${l.name} <span class="tag-pill gold">参考${l.price}${curName}</span></strong>
              <small>${l.hint}</small>
              <div class="craft-foot">
                <small style="color:${l.exposure > 0 ? "var(--ember)" : "var(--jade-bright)"};">财露${l.exposure >= 0 ? "+" : ""}${l.exposure}</small>
                <div style="display:flex;gap:4px;">
                  <button class="jade-btn sm" data-bid-start="${l.id}" ${bid ? "disabled" : ""}>竞价</button>
                  <button class="jade-btn sm primary" data-buy-lot="${l.id}" ${(s.stones < l.price || bid) ? "disabled" : ""}>一口价</button>
                </div>
              </div>
            </div>`).join("")}
        </div>
      </div>`, true);
    const checkAmbush = (ambush) => {
      if (ambush) {
        this.close();
        const loc = BMYL.Constants.LOCATIONS.find(l => l.id === s.location) || BMYL.Constants.LOCATIONS[0];
        app.toast("散场遭劫修黑吃黑截杀！", "bad");
        app.startCombat(BMYL.Enemies.makeExploreEncounter(loc, Math.max(2, s.level)), { isAmbush: true });
      }
    };
    document.getElementById("btn-bid-raise")?.addEventListener("click", () => {
      const res = BMYL.Turn.raiseAuctionBid(s, 0.2);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
      if (res.done && res.ambush) checkAmbush(true); else this.openAuction(app);
    });
    document.getElementById("btn-bid-cancel")?.addEventListener("click", () => {
      BMYL.Turn.cancelAuctionBid(s); this.openAuction(app);
    });
    document.querySelectorAll("[data-bid-start]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.startAuctionBid(s, b.dataset.bidStart);
      app.toast(res.msg, res.ok ? "good" : "bad"); this.openAuction(app);
    }));
    document.getElementById("btn-auc-sell")?.addEventListener("click", () => {
      const res = BMYL.Turn.consignPillAuction(s, "DAN-001");
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
      if (res.ambush) checkAmbush(true); else this.openAuction(app);
    });
    document.querySelectorAll("[data-buy-lot]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.buyAuctionLot(s, b.dataset.buyLot);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
      if (res.ambush) checkAmbush(true); else this.openAuction(app);
    }));
  },

  // 坊市买卖（双向交易：购买灵草/灵材/丹药/灵符 + 出售闲置）
  marketTab: "buy",
  marketTier: 1,
  catalogTab: "herb",

  openMarket(app) {
    const s = app.state;
    const curName = BMYL.Constants.getCurrencyName(s.level);
    const maxTier = BMYL.Constants.getMaxTierForLevel(s.level);
    const tab = this.marketTab || "buy";
    const tFilt = Math.min(maxTier, this.marketTier || 1);
    let body = "";
    if (tab === "grand" && BMYL.GrandLibrary) {
      const gl = BMYL.GrandLibrary;
      const gCat = this.grandCat || "herb";
      const rankOpen = (r) => gl.query({ cat: gCat, rank: r, qual: -1, maxLv: s.level, limit: 1 }).length > 0;
      let gRank = this.grandRank || 1;
      if (!rankOpen(gRank)) gRank = 1;
      const gQual = typeof this.grandQual === "number" ? this.grandQual : -1;
      const list = gl.query({ cat: gCat, rank: gRank, qual: gQual, maxLv: s.level, limit: 40 });
      body = `
        <p style="font-size:12.5px;color:var(--text-sub);">万宝阁仅售当前境界（Lv${s.level}）已激活之物（总库 <strong>${gl.total}</strong> 件，已激活 <strong>${gl.countUnlocked(s.level)}</strong> 件）！</p>
        <div class="filter-pills">
          ${gl.CATS.map(c => `<button class="filter-pill ${gCat === c.key ? "active" : ""}" data-gcat="${c.key}">${c.label}</button>`).join("")}
        </div>
        <div class="filter-pills">
          ${[1,2,3,4,5,6,7,8,9].map(r => {
            const okR = rankOpen(r);
            return `<button class="filter-pill ${gRank === r ? "active" : ""}" data-grank="${r}" ${okR ? "" : "disabled"} style="${okR ? "" : "opacity:0.4;"}">${okR ? "" : "🔒"}${gl.RANKS[r]}</button>`;
          }).join("")}
          <button class="filter-pill ${gQual === -1 ? "active" : ""}" data-gqual="-1">全品质</button>
          ${gl.QUALS.map((q, qi) => `<button class="filter-pill ${gQual === qi ? "active" : ""}" data-gqual="${qi}">${q}</button>`).join("")}
        </div>
        <div class="card-grid-2" style="max-height:280px;overflow-y:auto;">
          ${list.length ? list.map(it => `
            <div class="craft-card">
              <strong>${it.name} <span class="tag-pill gold">${it.rankLabel}·${it.quality}</span></strong>
              <small>${it.desc}</small>
              <div class="craft-foot"><small>${it.price} ${curName}｜有 ${s.items[it.id] || 0}</small><button class="jade-btn sm primary" data-buy-gl="${it.id}" ${s.stones < it.price ? "disabled" : ""}>购买</button></div>
            </div>`).join("") : `<p style="color:var(--text-dim);">当前等级尚无此品阶/品质已激活商品，升级后自动解锁！</p>`}
        </div>`;
    } else if (tab === "techs") {
      const list = ((BMYL.Compendium && BMYL.Compendium.coreTechniques19) || []).filter(t => (t.price || 0) > 0 && (t.rank || 1) <= maxTier);
      body = `<p style="font-size:13px;color:var(--text-sub);">当前境界开放至 <strong>${maxTier} 品</strong>功法（品阶×品质），购得后方可在【心法法宝】装配！</p>
        <div class="card-grid-2" style="max-height:330px;overflow-y:auto;">
          ${list.length ? list.map(t => {
            const owned = (s.ownedTechs || []).includes(t.id);
            return `<div class="craft-card" style="opacity:${owned ? 0.58 : 1};">
              <strong>${t.name} <span class="tag-pill gold">${t.rankLabel}·${t.quality}</span></strong>
              <small>${t.kind} · ${(t.desc || "").replace(/\{name\}/g, s.name)}</small>
              <div class="craft-foot"><small>${t.price} ${curName}</small><button class="jade-btn sm primary" data-buy-tech="${t.id}" ${(owned || s.stones < t.price) ? "disabled" : ""}>${owned ? "已习得" : "购入"}</button></div>
            </div>`;
          }).join("") : `<p style="color:var(--text-dim);">暂无此境界可购功法。</p>`}
        </div>`;
    } else if (tab === "treasures") {
      const list = ((BMYL.Compendium && BMYL.Compendium.coreTreasures12) || []).filter(t => (t.rank || 1) <= maxTier);
      body = `<p style="font-size:13px;color:var(--text-sub);">当前境界开放至 <strong>${maxTier} 品</strong>法宝法宝，购得后可穿戴生效，亦可炉铸自锻！</p>
        <div class="card-grid-2" style="max-height:330px;overflow-y:auto;">
          ${list.length ? list.map(t => {
            const owned = (s.ownedTreasures || []).includes(t.id);
            return `<div class="craft-card" style="opacity:${owned ? 0.58 : 1};">
              <strong>${t.name} <span class="tag-pill cyan">${t.rankLabel}·${t.quality}</span></strong>
              <small>${t.desc}</small>
              <div class="craft-foot"><small>${t.price} ${curName}</small><button class="jade-btn sm primary" data-buy-tr="${t.id}" ${(owned || s.stones < t.price) ? "disabled" : ""}>${owned ? "已拥有" : "购入"}</button></div>
            </div>`;
          }).join("") : `<p style="color:var(--text-dim);">暂无此境界可购法宝。</p>`}
        </div>`;
    } else if (tab === "scrolls") {
      const allSc = Object.values(BMYL.Catalog.SCROLLS || {}).filter(sc => (sc.tier || 1) <= maxTier);
      body = `
        <p style="font-size:11.5px;color:var(--text-sub);">当前境界开放至 <strong>${maxTier} 阶</strong>玉简，参悟永久掌握丹方/符方/阵图并提升神魂+1！当前已悟 <strong>${(s.unlockedRecipes || []).length}</strong> 部。</p>
        <div class="card-grid-2" style="max-height:300px;overflow-y:auto;">
          ${allSc.slice(0, 36).map(sc => {
            const done = (s.unlockedRecipes || []).includes(sc.targetId);
            return `<div class="craft-card" style="opacity:${done ? 0.58 : 1};">
              <strong>${sc.name} <span class="tag-pill cyan">${sc.tier}阶</span></strong>
              <small>${sc.kind} · ${sc.desc.slice(0, 32)}</small>
              <div class="craft-foot">
                <small>${sc.price} ${curName}</small>
                <button class="jade-btn sm primary" data-learn-sc="${sc.id}" ${(done || s.stones < sc.price) ? "disabled" : ""}>${done ? "已悟" : "参悟"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>`;
    } else if (tab === "buy") {
      const list = Object.values(BMYL.Catalog.items).filter(it => (it.price || 0) > 0 && it.cat !== "ash" && (it.tier || 1) === tFilt);
      body = `
        <div class="filter-pills">
          ${Array.from({ length: maxTier }, (_, i) => i + 1).map(t => `<button class="filter-pill ${t === tFilt ? "active" : ""}" data-mtier="${t}">${t}阶</button>`).join("")}
        </div>
        <div class="card-grid-2" style="max-height:300px;overflow-y:auto;">
          ${list.slice(0, 24).map(it => {
            const p = Math.max(1, Math.round(it.price * ((s.alchemistRank || 0) >= 1 && it.cat === "herb" ? 0.95 : 1)));
            return `<div class="craft-card">
              <strong>${it.name} <span class="tag-pill gold">${it.grade || "下~极品"}</span></strong>
              <small>${(it.desc || "").slice(0, 44)}</small>
              <div class="craft-foot">
                <small>${p} ${curName}｜有 ${s.items[it.id] || 0}</small>
                <button class="jade-btn sm primary" data-buy-id="${it.id}" ${s.stones < p ? "disabled" : ""}>购买</button>
              </div>
            </div>`;
          }).join("")}
        </div>`;
    } else {
      const owned = Object.entries(s.items).filter(([, q]) => q > 0).map(([id, q]) => ({ id, q, info: BMYL.Catalog.items[id] })).filter(x => x.info && x.info.cat !== "ash");
      body = owned.length ? `<div class="card-grid-2" style="max-height:300px;overflow-y:auto;">
        ${owned.map(({ id, q, info }) => {
          const sellP = Math.max(1, Math.round((info.price || (info.eq || 2) * 1.5) * 0.65));
          return `<div class="craft-card">
            <strong>${info.name} <span class="tag-pill">×${q}</span></strong>
            <small>${info.tier || 1}阶 · ${info.grade || "下~极品"}</small>
            <div class="craft-foot">
              <small>回收 ${sellP} ${curName}</small>
              <button class="jade-btn sm" data-sell-id="${id}">出售×1</button>
            </div>
          </div>`;
        }).join("")}
      </div>` : `<p style="color:var(--text-dim);">暂无可售之物。</p>`;
    }
    this.open(`
      <div class="modal-head"><h3>⚖ 云梦坊市 · ${curName} ${s.stones}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="filter-pills">
          <button class="filter-pill ${tab === "buy" ? "active" : ""}" data-mtab="buy">采购物资</button>
          <button class="filter-pill ${tab === "grand" ? "active" : ""}" data-mtab="grand">万宝阁</button>
          <button class="filter-pill ${tab === "scrolls" ? "active" : ""}" data-mtab="scrolls">玉简坊</button>
          <button class="filter-pill ${tab === "techs" ? "active" : ""}" data-mtab="techs">心法坊</button>
          <button class="filter-pill ${tab === "treasures" ? "active" : ""}" data-mtab="treasures">法宝坊</button>
          <button class="filter-pill ${tab === "sell" ? "active" : ""}" data-mtab="sell">变现出售</button>
        </div>
        ${body}
      </div>`, true);
    document.querySelectorAll("[data-mtab]").forEach(b => b.addEventListener("click", () => { this.marketTab = b.dataset.mtab; this.openMarket(app); }));
    document.querySelectorAll("[data-mtier]").forEach(b => b.addEventListener("click", () => { this.marketTier = +b.dataset.mtier; this.openMarket(app); }));
    document.querySelectorAll("[data-gcat]").forEach(b => b.addEventListener("click", () => { this.grandCat = b.dataset.gcat; this.openMarket(app); }));
    document.querySelectorAll("[data-grank]").forEach(b => b.addEventListener("click", () => { this.grandRank = +b.dataset.grank; this.openMarket(app); }));
    document.querySelectorAll("[data-gqual]").forEach(b => b.addEventListener("click", () => { this.grandQual = +b.dataset.gqual; this.openMarket(app); }));
    document.querySelectorAll("[data-buy-gl]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.buyGrandItem(s, b.dataset.buyGl);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openMarket(app);
    }));
    document.querySelectorAll("[data-buy-tech]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.buyTech(s, b.dataset.buyTech);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openMarket(app);
    }));
    document.querySelectorAll("[data-buy-tr]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.buyTreasure(s, b.dataset.buyTr);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openMarket(app);
    }));
    document.querySelectorAll("[data-learn-sc]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.buyAndLearnScroll(s, b.dataset.learnSc);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openMarket(app);
    }));
    document.querySelectorAll("[data-buy-id]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.buyItem(s, b.dataset.buyId, 1);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openMarket(app);
    }));
    document.querySelectorAll("[data-sell-id]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.sellItem(s, b.dataset.sellId, 1);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openMarket(app);
    }));
  },

  // 丹师公会认证（神念定品！）
  openAlchemistGuild(app) {
    const s = app.state;
    const fmt = (n) => BMYL.Constants.fmtNum(n);
    const curName = BMYL.Constants.getCurrencyName(s.level);
    const dwCount = s.danWenCount || 0;
    const dwCost = 60 * (dwCount + 1);
    const canWriteDw = ((s.alchemistRank || 0) >= 4 || s.level >= 41) && (s.ess || 0) >= dwCost;
    this.open(`
      <div class="modal-head"><h3>◈ 丹师公会（1–9 品）· 当前 ${s.alchemistRank ? `${s.alchemistRank}品` : "未认证"}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <p style="font-size:12.5px;color:var(--text-sub);">对标《聚宝仙盆》圣丹城铁律：<strong>逐级认证 + 官方试材实考 + 高品万卷碑丹文留痕</strong>！当前神魂：<strong>${fmt(s.body.神魂)}</strong>（${curName} ${fmt(s.stones)} · 道源 ${fmt(s.ess || 0)}）。</p>
        <div class="item-card-row" style="border-color:rgba(123,227,190,0.45);margin-bottom:8px;">
          <div><strong>圣丹城【万卷碑】丹文留痕：已刻 ${dwCount} 篇</strong><small>五品丹皇需 ≥1 篇，六品 ≥3 篇，七品 ≥5 篇，八品 ≥8 篇，九品 ≥12 篇（需四品丹王或 Lv41+，耗 ${fmt(dwCost)} 道源）</small></div>
          <button class="jade-btn sm ${canWriteDw ? "primary" : ""}" id="btn-engrave-dw" ${canWriteDw ? "" : "disabled"}>撰写丹文 (+1)</button>
        </div>
        <div class="card-grid-2" style="max-height:330px;overflow-y:auto;">
          ${BMYL.Constants.ALCHEMIST_RANKS.map(r => {
            const done = (s.alchemistRank || 0) >= r.rank;
            const locked = r.rank > (s.alchemistRank || 0) + 1;
            const hiddenFar = r.minLv > s.level + 45 && !done;
            if (hiddenFar) {
              return `<div class="craft-card" style="opacity:0.38;border-style:dashed;"><strong>🔒 ${r.rank}品 · ${r.name}</strong><small>境界未至（需踏入高境 Lv${r.minLv}+ 后揭晓）</small></div>`;
            }
            return `<div class="craft-card" style="opacity:${locked ? 0.58 : 1};">
              <strong>${r.name} <span class="tag-pill gold">${fmt(r.stonesFee)}${r.cur || curName}</span></strong>
              <small>${r.desc}\n实考：${r.reqText || ""}</small>
              <div class="craft-foot">
                <small>需神魂 ≥ ${fmt(r.spiritReq)}</small>
                <button class="jade-btn sm primary" data-cert="${r.rank}" ${(done || locked) ? "disabled" : ""}>${done ? "已证" : "应考"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>`, true);
    document.getElementById("btn-engrave-dw")?.addEventListener("click", () => {
      const res = BMYL.Turn.engraveDanWen(s);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openAlchemistGuild(app);
    });
    document.querySelectorAll("[data-cert]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.certifyAlchemist(s, +b.dataset.cert);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openAlchemistGuild(app);
    }));
  },

  // 限级历练秘境谷（严格等级门禁！）
  openSecretValleys(app) {
    const s = app.state;
    const shown = BMYL.Constants.SECRET_VALLEYS.filter(v => v.minLv <= s.level + 15);
    const hiddenCnt = BMYL.Constants.SECRET_VALLEYS.length - shown.length;
    this.open(`
      <div class="modal-head"><h3>◈ 限级秘境谷（三层深入）· 当前 Lv${s.level}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <p style="font-size:12px;color:var(--text-sub);">严格遵循修仙门禁，超阶禁入！${hiddenCnt > 0 ? `（尚有 ${hiddenCnt} 座高界秘境未显露）` : ""}</p>
        <div class="card-grid-2">
          ${shown.map(v => {
            const inRange = s.level >= v.minLv && s.level <= v.maxLv;
            return `<div class="craft-card" style="opacity:${inRange ? 1 : 0.55};">
              <strong>${v.name} <span class="tag-pill ${inRange ? "jade" : "red"}">Lv${v.minLv}–${v.maxLv}</span></strong>
              <small>${v.desc}（基费 ${v.costStones}）</small>
              <div class="craft-foot" style="gap:4px;flex-wrap:wrap;">
                <button class="jade-btn sm primary" data-valley="${v.id}" data-depth="1" ${!inRange ? "disabled" : ""}>外围</button>
                <button class="jade-btn sm" data-valley="${v.id}" data-depth="2" ${!inRange ? "disabled" : ""}>深处</button>
                <button class="jade-btn sm" data-valley="${v.id}" data-depth="3" ${!inRange ? "disabled" : ""}>核心</button>
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>`, true);
    document.querySelectorAll("[data-valley]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.enterSecretValley(s, b.dataset.valley, +b.dataset.depth || 1);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
      if (res.combat) { this.close(); app.startCombat(res.combat, {}); }
      else this.openSecretValleys(app);
    }));
  },

  // 丹灵小满道德抉择弹窗
  openXiaomanChoice(app) {
    this.open(`
      <div class="modal-head"><h3>✦ 抉择 · 九转丹灵小满</h3></div>
      <div class="modal-body">
        <div class="modal-story-text">地火窟底，九转孕灵丹化形的小姑娘怯生生抱住炉沿。老君挑眉看你：“救还是吞？全凭你自己的道心。”</div>
        <div class="modal-choices">
          <button class="event-choice-btn" data-xm="save"><strong>护下小满 · 留驻丹房</strong><small>功德+12 · 道心·护+1 · 清空丹毒 · 降丹渣稳九转</small></button>
          <button class="event-choice-btn" data-xm="devour"><strong>强吞九转丹核</strong><small>丹田承载+18 · 神魂+8 · 业力+15 · 永失丹灵</small></button>
        </div>
      </div>`);
    document.querySelectorAll("[data-xm]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.resolveXiaoman(app.state, b.dataset.xm);
      this.close(); app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    }));
  },

  // 多色丹雷互动弹窗
  openPillThunder(app, info) {
    this.open(`
      <div class="modal-head"><h3>⚡ ${info.colors}色丹雷降临！</h3></div>
      <div class="modal-body">
        <div class="modal-story-text">炼成无瑕【${info.pillName}】引动苍穹 <strong>${info.colors} 色丹雷</strong>！整座山门震动，你打算如何应对？</div>
        <div class="modal-choices">
          <button class="event-choice-btn" data-th="tank"><strong>肉身硬扛丹雷！</strong><small>损气血 · 额外多得1枚无瑕丹 + 悟性+2 + 声望暴涨</small></button>
          <button class="event-choice-btn" data-th="absorb"><strong>祭太清八卦炉吞雷淬壁</strong><small>无伤 · 炉壁耐久+${10 + info.colors * 4} · 道源+${15 + info.colors * 8}</small></button>
          <button class="event-choice-btn" data-th="abandon"><strong>弃丹避雷保安全</strong><small>失1枚成丹 · 平安无伤</small></button>
        </div>
      </div>`);
    document.querySelectorAll("[data-th]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.resolvePillThunder(app.state, b.dataset.th, info.pillId, info.pillName, info.colors);
      this.close(); app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    }));
  },

  // 元婴圆满「化凡悟道」凝意境弹窗（破化神必考！）
  openHuafanModal(app) {
    this.open(`
      <div class="modal-head"><h3>◈ 化凡悟道 · 放下极境凝意境</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="modal-story-text">丹药堆不出化神，前期极境神识戾气反而堵死心境！封存修为下山走一遭红尘，择一道路凝出你的<strong>本命精神意境</strong>：</div>
        <div class="modal-choices">
          ${BMYL.Constants.HUAFAN_DOMAINS.map(d =>
            `<button class="event-choice-btn" data-dom="${d.key}"><strong>${d.name}（${d.role}）</strong><small>${d.desc}</small></button>`
          ).join("")}
        </div>
      </div>`);
    document.querySelectorAll("[data-dom]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.completeHuafan(app.state, b.dataset.dom);
      this.close(); app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll();
    }));
  },

  // 地火炼气塔（9层，硬验炼体与神念！）
  openPagoda(app) {
    const s = app.state;
    this.open(`
      <div class="modal-head"><h3>❖ 地火炼气塔 · 当前最高 ${s.pagodaBest || 0}/9 层</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <p style="font-size:12px;color:var(--text-sub);">越深层地火与心火越狂暴，硬验<strong>筋骨（${s.body.筋骨}）</strong>与<strong>神魂（${s.body.神魂}）</strong>！</p>
        <div class="card-grid-2">
          ${BMYL.Constants.PAGODA_FLOORS.map(f => {
            const done = (s.pagodaBest || 0) >= f.floor;
            const lock = f.floor > (s.pagodaBest || 0) + 1;
            return `<div class="craft-card" style="opacity:${lock ? 0.5 : 1};">
              <strong>${f.name} <span class="tag-pill ${done ? "jade" : "gold"}">${done ? "已通" : "待闯"}</span></strong>
              <small>需筋骨 ${f.bodyReq} / 神魂 ${f.spiritReq}｜修为+${f.expBonus} · 道源+${f.essGain}</small>
              <div class="craft-foot">
                <small>炼体神魂双+2</small>
                <button class="jade-btn sm primary" data-pagoda="${f.floor}" ${(done || lock) ? "disabled" : ""}>${done ? "已破" : "闯塔"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>`, true);
    document.querySelectorAll("[data-pagoda]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.climbPagoda(s, +b.dataset.pagoda);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openPagoda(app);
    }));
  },

  // 强榜擂台挑战
  openArena(app) {
    const s = app.state;
    const curName = BMYL.Constants.getCurrencyName(s.level);
    const shown = BMYL.Constants.ARENA_RANKINGS.filter(r => r.lv <= s.level + 15 || (s.arenaBeaten || []).includes(r.rank));
    const hiddenCnt = BMYL.Constants.ARENA_RANKINGS.length - shown.length;
    this.open(`
      <div class="modal-head"><h3>⚔️ 强榜擂台 · 已胜 ${(s.arenaBeaten || []).length}/${BMYL.Constants.ARENA_RANKINGS.length}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        ${hiddenCnt > 0 ? `<p style="font-size:12px;color:var(--text-sub);">尚有 ${hiddenCnt} 位高境榜首未踏足该界域，晋升后陆续揭榜！</p>` : ""}
        <div class="card-grid-2">
          ${shown.map(r => {
            const done = (s.arenaBeaten || []).includes(r.rank);
            return `<div class="craft-card" style="opacity:${done ? 0.65 : 1};">
              <strong>第${r.rank}名 · ${r.name} <span class="tag-pill gold">Lv${r.lv}</span></strong>
              <small>${r.desc}</small>
              <div class="craft-foot">
                <small>${curName}+${r.rewardStones} · 香火+${r.rewardIncense}</small>
                <button class="jade-btn sm primary" data-arena="${r.rank}" ${done ? "disabled" : ""}>${done ? "已胜" : "挑战"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>`, true);
    document.querySelectorAll("[data-arena]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.challengeArena(s, +b.dataset.arena);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openArena(app);
    }));
  },

  // 丹霞学院/拍卖会快捷说明保留
  openSimpleScroll(app, title, text) {
    const formatted = String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>");
    this.open(`
      <div class="modal-head"><h3>${title}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body"><div class="modal-story-text">${formatted}</div></div>
      <div class="modal-foot"><button class="jade-btn primary" data-close-modal>知晓</button></div>`);
  },

  // ☰ 菜单（收拢基础功能 + 与主页一致的循序解锁门禁！）
  openMenu(app) {
    const s = app.state;
    const hasGear = s.chapter >= 2 || (s.ownedTechs || []).length > 1 || (s.ownedTreasures || []).length > 0 || s.forgedItems.length > 0;
    const hasPet = (s.pets || []).length > 0;
    const hasDip = !!(s.sect && s.sect.unlocked);
    this.open(`
      <div class="modal-head"><h3>☰ 菜单</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="card-grid-2">
          <button class="event-choice-btn" id="m-quests"><strong>◈ 任务中心</strong><small>主线84/支线24</small></button>
          <button class="event-choice-btn" id="m-bag"><strong>❖ 储物袋</strong><small>4列格子</small></button>
          <button class="event-choice-btn" id="m-char"><strong>☯ 修士面板</strong><small>三界243 级</small></button>
          <button class="event-choice-btn" id="m-gear" ${hasGear ? "" : "disabled"}><strong>${hasGear ? "⚔ " : "🔒 "}心法法宝灵食</strong><small>${hasGear ? "装配/烹饪" : "获功法/法宝解锁"}</small></button>
          <button class="event-choice-btn" id="m-dip" ${hasDip ? "" : "disabled"}><strong>${hasDip ? "✦ " : "🔒 "}宗门外交</strong><small>${hasDip ? "互市/盟约/征伐" : "第15章立宗解锁"}</small></button>
          <button class="event-choice-btn" id="m-npcs"><strong>◎ 人物志</strong><small>已识 ${BMYL.Turn.getAccessibleNpcs(s).length} 人</small></button>
          <button class="event-choice-btn" id="m-pets" ${hasPet ? "" : "disabled"}><strong>${hasPet ? "✦ " : "🔒 "}灵宠进化</strong><small>${hasPet ? "三阶仙宠" : "收服首宠解锁"}</small></button>
          <button class="event-choice-btn" id="m-replay"><strong>◇ 剧情回放</strong><small>已阅 ${(s.seenScenes || []).length} 段</small></button>
          <button class="event-choice-btn" id="m-chr"><strong>▤ 传记导出</strong><small>小说卷纲</small></button>
          <button class="event-choice-btn" id="m-cat"><strong>▦ 百艺生灵谱</strong><small>已活 ${BMYL.GrandLibrary ? `${BMYL.GrandLibrary.countUnlocked(s.level)}/${BMYL.GrandLibrary.total}` : 731}</small></button>
          <button class="event-choice-btn" id="m-save"><strong>◆ 手动存档</strong><small>写本地</small></button>
          <button class="event-choice-btn" id="m-set"><strong>⚙ 游戏设置</strong><small>文字速度</small></button>
          <button class="event-choice-btn" id="m-title"><strong>⌂ 返回标题</strong><small>保留存档</small></button>
        </div>
      </div>`);
    document.getElementById("m-quests").addEventListener("click", () => this.openQuests(app, "side"));
    document.getElementById("m-bag").addEventListener("click", () => this.openBag(app));
    document.getElementById("m-char").addEventListener("click", () => this.openCharSheet(app));
    document.getElementById("m-gear")?.addEventListener("click", () => this.openGear(app));
    document.getElementById("m-dip")?.addEventListener("click", () => this.openSectDiplomacy(app));
    document.getElementById("m-npcs").addEventListener("click", () => this.openNpcs(app));
    document.getElementById("m-pets")?.addEventListener("click", () => this.openPetEvo(app));
    document.getElementById("m-replay").addEventListener("click", () => this.openReplayMenu(app));
    document.getElementById("m-chr").addEventListener("click", () => this.openChronicle(app));
    document.getElementById("m-cat").addEventListener("click", () => this.openCatalog(app));
    document.getElementById("m-save").addEventListener("click", () => { BMYL.State.save(app.state, true); app.toast("已存档", "good"); this.close(); });
    document.getElementById("m-set").addEventListener("click", () => this.openSettings(app));
    document.getElementById("m-title").addEventListener("click", () => { BMYL.State.save(app.state, true); this.close(); app.showScreen("title"); });
  },

  // 📜 独立任务中心（待领取置顶！支持 forceTab 强制切换至支线！）
  questTab: "side",
  openQuests(app, forceTab) {
    const s = app.state;
    if (forceTab) this.questTab = forceTab;
    const tab = this.questTab || "side";
    const mainSteps = (BMYL.Quests && BMYL.Quests.MAIN_STEPS) || [];
    const sideQuests = (BMYL.Quests && BMYL.Quests.SIDE_QUESTS) || [];
    const curPs = (BMYL.Playstyles || []).find(p => p.key === (s.playstyle || "alchemy")) || { name: "丹道宗师流" };
    let body = "";
    if (tab === "side") {
      // 仅展示当前等级 +10 以内可接触或已领的支线，杜绝炼气期看到神荒/仙域/归元订单！
      const visSq = sideQuests.filter(sq => (s.claimedSideQuests || []).includes(sq.id) || (sq.lvReq || 1) <= s.level + 10);
      const hidSq = sideQuests.length - visSq.length;
      const ranked = visSq.map(sq => {
        const p = BMYL.Turn.getSideQuestProgress(s, sq);
        const rank = p.ready ? 0 : p.claimed ? 3 : (s.level >= (sq.lvReq || 1) ? 1 : 2);
        return { sq, p, rank };
      }).sort((a, b) => a.rank - b.rank || (a.sq.lvReq || 1) - (b.sq.lvReq || 1));
      const claimable = ranked.filter(x => x.p.ready).length;
      body = `
        <p style="font-size:13px;color:var(--text-sub);">当前开放 <strong>${visSq.length}</strong> 条支线/悬赏（待领奖：<strong style="color:var(--jade-bright);">${claimable}</strong> 条，已完成 <strong>${(s.claimedSideQuests || []).length}</strong> 条${hidSq > 0 ? `，尚有 ${hidSq} 条高境悬赏未开放` : ""}）· 「待领取」已置顶。</p>
        <div class="card-grid-2" style="max-height:380px;overflow-y:auto;">
          ${ranked.map(({ sq, p }) => {
            return `<div class="craft-card" style="opacity:${p.claimed ? 0.55 : 1};border-color:${p.ready ? "var(--gold-bright)" : "rgba(198,158,88,0.28)"};${p.ready ? "background:linear-gradient(135deg,rgba(42,96,74,0.42),rgba(19,36,42,0.92));box-shadow:0 0 14px rgba(131,236,208,0.22);" : ""}">
              <strong>${p.ready ? "✦ " : ""}${sq.title} <span class="tag-pill ${p.claimed ? "jade" : p.ready ? "gold" : "cyan"}">${p.ready ? "待领取" : sq.cat}</span></strong>
              <small>${sq.desc}</small>
              <div class="craft-foot">
                <small>进度 ${p.label} · 奖+${sq.rewardStones}币/+${sq.rewardExp}修</small>
                <button class="jade-btn sm ${p.ready ? "primary" : ""}" data-claim-sq="${sq.id}" ${!p.ready ? "disabled" : ""}>${p.claimed ? "已领" : p.ready ? "领取奖励" : "未满"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>`;
    } else if (tab === "main") {
      // 主线排序：当前章置顶，未来 > chapter+1 遮罩防剧透！
      const visMain = mainSteps.filter(ms => ms.ch <= s.chapter + 1);
      const hidMain = mainSteps.length - visMain.length;
      const rankedMain = visMain.map(ms => {
        const done = ms.ch < s.chapter;
        const cur = ms.ch === s.chapter;
        return { ms, done, cur, rank: cur ? 0 : done ? 2 : 1 };
      }).sort((a, b) => a.rank - b.rank || a.ms.ch - b.ms.ch);
      body = `
        <p style="font-size:13px;color:var(--text-sub);">当前历程：<strong>第 ${s.chapter} 章 · Lv${s.level}</strong>（已解锁 ${visMain.length}/${mainSteps.length} 步${hidMain > 0 ? `，余 ${hidMain} 步随推进揭晓` : ""}）。</p>
        <div style="display:flex;flex-direction:column;gap:8px;max-height:380px;overflow-y:auto;">
          ${rankedMain.map(({ ms, done, cur }) => {
            return `<div class="item-card-row" style="border-color:${cur ? "var(--gold-bright)" : done ? "rgba(82,196,132,0.4)" : "rgba(198,158,88,0.18)"};opacity:${done ? 0.62 : 1};">
              <div>
                <strong>${done ? "✓ " : cur ? "▶ " : ""}[第${ms.ch}章 · ${ms.plane}] ${ms.title} <span class="tag-pill ${cur ? "gold" : done ? "jade" : ""}">Lv${ms.lvReq}+</span></strong>
                <small>${(ms.story || "").replace(/\{name\}/g, s.name).slice(0, 86)}…</small>
              </div>
              <small style="color:var(--gold-bright);white-space:nowrap;">${ms.rewardText || ""}</small>
            </div>`;
          }).join("")}
        </div>`;
    } else if (tab === "style") {
      body = `
        <p style="font-size:11.5px;color:var(--text-sub);">不同修士有不同玩法！可随时切换主修流派（当前：<strong>${curPs.name}</strong>）。</p>
        <div class="card-grid-2" style="max-height:340px;overflow-y:auto;">
          ${(BMYL.Playstyles || []).map(ps => {
            const active = (s.playstyle || "alchemy") === ps.key;
            return `<div class="craft-card" style="border-color:${active ? "var(--gold-bright)" : "rgba(198,158,88,0.28)"};">
              <strong>${ps.icon} ${ps.name} ${active ? '<span class="tag-pill gold">主修</span>' : ""}</strong>
              <small>${ps.desc}\n加成：${ps.bonus}</small>
              <div class="craft-foot">
                <small>修速×${ps.expMul}</small>
                <button class="jade-btn sm ${active ? "" : "primary"}" data-pick-style="${ps.key}" ${active ? "disabled" : ""}>${active ? "当前" : "转修"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>`;
    } else {
      const nextTrialKey = Object.keys(BMYL.Story.TRIALS).find(k => BMYL.Story.TRIALS[k].targetLv > s.level) || "zhuji";
      const prof = BMYL.Turn.getTribulationProfile(s, nextTrialKey);
      const gateLv = prof ? prof.trial.targetLv - 1 : 999;
      const expNeed = BMYL.Math.getExpNext(s.level);
      const canTribNow = !!prof && s.level === gateLv && s.exp >= expNeed;
      body = `
        <p style="font-size:11.5px;color:var(--text-sub);">每升一个大境界均需渡【雷劫/心魔劫/天道罚印】！<strong>必须达到该境圆满且修为攒满</strong>方可引雷渡劫。</p>
        ${prof ? `<div class="item-card-row" style="border-color:var(--ember);">
          <div>
            <strong>下一场天劫：${prof.tierName}（${prof.trial.name} → ${prof.trial.targetRealm}）</strong>
            <small>门槛 Lv${gateLv} 满修为（当前 Lv${s.level} · ${BMYL.Constants.fmtNum(s.exp)}/${BMYL.Constants.fmtNum(expNeed)}）｜共 ${prof.waves} 道天雷｜业力罚 +${Math.round(prof.karmaPenalty * 100)}%｜${prof.fatal ? "致命！可身死道消" : "低阶警示"}</small>
          </div>
          <button class="jade-btn sm primary" id="btn-q-try-trib" ${canTribNow ? "" : "disabled"}>${canTribNow ? "引雷突破！" : `需Lv${gateLv}满修`}</button>
        </div>` : ""}
        <div class="card-grid-2" style="max-height:240px;overflow-y:auto;">
          ${Object.keys(BMYL.Story.TRIALS).filter(k => BMYL.Story.TRIALS[k].targetLv <= s.level + 30).slice(0, 12).map(k => {
            const p = BMYL.Turn.getTribulationProfile(s, k);
            return `<div class="craft-card"><strong>${p.trial.targetRealm} · ${p.tierName}</strong><small>Lv${p.trial.targetLv} · ${p.waves}道雷 · ${p.fatal ? "致命天罚" : "轻度警示"}</small></div>`;
          }).join("")}
        </div>`;
    }
    this.open(`
      <div class="modal-head"><h3>◈ 任务中心 · Lv${s.level} · 流派【${curPs.name}】</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="filter-pills">
          <button class="filter-pill ${tab === "side" ? "active" : ""}" data-qtab="side">支线/悬赏 (${sideQuests.length})</button>
          <button class="filter-pill ${tab === "main" ? "active" : ""}" data-qtab="main">主线全步 (${mainSteps.length})</button>
          <button class="filter-pill ${tab === "style" ? "active" : ""}" data-qtab="style">七大流派</button>
          <button class="filter-pill ${tab === "trib" ? "active" : ""}" data-qtab="trib">天劫预警</button>
        </div>
        ${body}
      </div>`, true);
    document.querySelectorAll("[data-qtab]").forEach(b => b.addEventListener("click", () => { this.questTab = b.dataset.qtab; this.openQuests(app); }));
    document.querySelectorAll("[data-claim-sq]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.claimSideQuest(s, b.dataset.claimSq);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openQuests(app);
    }));
    document.querySelectorAll("[data-pick-style]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.setPlaystyle(s, b.dataset.pickStyle);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openQuests(app);
    }));
    document.getElementById("btn-q-try-trib")?.addEventListener("click", () => {
      const nextTrialKey = Object.keys(BMYL.Story.TRIALS).find(k => BMYL.Story.TRIALS[k].targetLv > s.level) || "zhuji";
      this.openTrial(app, nextTrialKey);
    });
  },

  // 👥 三界人物志·交互殿（严格界域隔离：只显示已踏入界域且结识之角色，杜绝筑基对话神帝！）
  npcFilter: "all",
  openNpcs(app) {
    const s = app.state;
    const raw = BMYL.NPCs || [];
    const accessible = BMYL.Turn.getAccessibleNpcs(s);
    const hiddenCnt = raw.length - accessible.length;
    const curWorld = BMYL.Constants.getWorldForLevel(s.level);
    const pOrder = BMYL.Constants.getWorldOrder(curWorld);
    const filt = this.npcFilter || "all";
    const worldTabs = [["all","已识全部"],["人界","人界"]];
    if (s.level >= 37) { worldTabs.push(["上域","人界上域"]); if (s.chapter >= 17 || s.level >= 64) worldTabs.push(["地府","地府"]); }
    if (pOrder >= 2) worldTabs.push(["仙界","仙界"]);
    if (pOrder >= 3) worldTabs.push(["神界","神界"]);
    const validFilt = worldTabs.some(([k]) => k === filt) ? filt : "all";
    const list = validFilt === "all" ? accessible : accessible.filter(n => (n.world || "人界") === validFilt);
    this.open(`
      <div class="modal-head"><h3>◈ 人物志 · 当前【${curWorld}】（已识 ${accessible.length}/${raw.length} 位）</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        ${hiddenCnt > 0 ? `<p style="font-size:12.5px;color:var(--text-sub);">尚有 <strong>${hiddenCnt}</strong> 位未遇或他界（仙/神界）人物，随境界飞升与剧情推进逐步结识！</p>` : ""}
        <div class="filter-pills">
          ${worldTabs.map(([k,n]) =>
            `<button class="filter-pill ${validFilt === k ? "active" : ""}" data-nfilt="${k}">${n}</button>`
          ).join("")}
        </div>
        <div class="party-grid" style="max-height:360px;overflow-y:auto;">
          ${list.map(n => {
            const ns = (s.npcState && s.npcState[n.id]) || { affinity: 10, enmity: 0 };
            const canSocial = BMYL.Turn.isNpcSocialAllowed(s, n);
            return `<div class="party-card" style="opacity:${canSocial ? 1 : 0.72};">
              <strong style="color:${n.color};">${n.icon} ${(n.name || "").replace(/\{name\}/g, s.name)} <span class="tag-pill">${n.rel}</span></strong>
              <small>${n.world || "人界"} · ${n.faction} · ${n.realm}｜好感 <strong style="color:var(--jade-bright);">${ns.affinity}</strong> 怨 ${ns.enmity}</small>
              <small style="color:var(--text-sub);">${n.bio}</small>
              ${canSocial ? `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px;">
                <button class="jade-btn sm" data-npc-act="visit" data-npc-id="${n.id}">拜访</button>
                <button class="jade-btn sm" data-npc-act="gift" data-npc-id="${n.id}">赠礼</button>
                <button class="jade-btn sm" data-npc-act="spar" data-npc-id="${n.id}">切磋</button>
                <button class="jade-btn sm primary" data-npc-act="comm" data-npc-id="${n.id}">委任</button>
              </div>` : `<small style="color:var(--ember);margin-top:4px;">立场敌对 / 尚未冰释，暂不可私下交往</small>`}
            </div>`;
          }).join("")}
        </div>
      </div>`, true);
    document.querySelectorAll("[data-nfilt]").forEach(b => b.addEventListener("click", () => { this.npcFilter = b.dataset.nfilt; this.openNpcs(app); }));
    document.querySelectorAll("[data-npc-act]").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.npcId, act = b.dataset.npcAct;
      const res = act === "visit" ? BMYL.Turn.visitNpc(s, id)
        : act === "gift" ? BMYL.Turn.giftNpc(s, id)
        : act === "spar" ? BMYL.Turn.sparNpc(s, id)
        : BMYL.Turn.requestNpcCommission(s, id);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openNpcs(app);
    }));
  },

  // 🗡 心法 / 法宝装备 / 灵食烹饪殿（严格按已获取展示：一品~九品 × 下/中/上/极品！）
  gearTab: "tech",
  openGear(app) {
    const s = app.state;
    const tab = this.gearTab || "tech";
    const maxTier = BMYL.Constants.getMaxTierForLevel(s.level);
    let body = "";
    if (tab === "tech") {
      const allTechs = ((BMYL.Compendium && BMYL.Compendium.coreTechniques19) || []);
      const techs = allTechs
        .filter(t => (s.ownedTechs || []).includes(t.id) || (t.rank || 1) <= maxTier)
        .slice()
        .sort((a, b) => Number((s.ownedTechs || []).includes(b.id)) - Number((s.ownedTechs || []).includes(a.id)) || (a.rank || 1) - (b.rank || 1));
      const hidTech = allTechs.length - techs.length;
      const ownedCnt = allTechs.filter(t => (s.ownedTechs || []).includes(t.id)).length;
      body = `<p style="font-size:13px;color:var(--text-sub);">当前主修：<strong>${s.techName}</strong>（已获 <strong>${ownedCnt}/${allTechs.length}</strong> 部${hidTech > 0 ? `，余 ${hidTech} 部高品秘籍待境界提升后显露` : ""}）。</p>
        <div class="card-grid-2" style="max-height:360px;overflow-y:auto;">
          ${techs.map(t => {
            const owned = (s.ownedTechs || []).includes(t.id);
            const on = s.equippedTech === t.id;
            const reqRank = Math.min(9, t.rank || 1);
            const overRealm = reqRank > maxTier;
            const canEq = owned && !on && !overRealm;
            return `<div class="craft-card" style="opacity:${owned && !overRealm ? 1 : 0.52};border-style:${owned ? "solid" : "dashed"};border-color:${on ? "var(--gold-bright)" : overRealm ? "rgba(226,90,72,0.4)" : "rgba(198,158,88,0.28)"};">
              <strong>${owned && !overRealm ? "" : "🔒 "}${t.name} <span class="tag-pill ${on ? "gold" : overRealm ? "ember" : owned ? "cyan" : ""}">${t.rankLabel || "一品"}·${t.quality || "下品"}</span></strong>
              <small>${t.kind || "心法"} · ${(t.desc || "").replace(/\{name\}/g, s.name)}</small>
              <div class="craft-foot">
                <small>${overRealm ? `限${maxTier}品 · 破境解封` : owned ? `属性：${t.elem || "归元"}` : (t.price ? `未获 · 坊市${t.price}` : "未获 · 主线/奇遇")}</small>
                <button class="jade-btn sm ${canEq ? "primary" : ""}" data-eq-tech="${t.id}" ${canEq ? "" : "disabled"}>${on ? "主修中" : overRealm ? "境未至" : owned ? "装配" : "未获得"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>`;
    } else if (tab === "tr") {
      const eq = s.equippedTreasures || [];
      const trs = (BMYL.Compendium && BMYL.Compendium.coreTreasures12) || [];
      const forged = BMYL.Constants.FORGE_RECIPES.filter(r => s.forgedItems.includes(r.id));
      const visTrs = trs.filter(x => (s.ownedTreasures || []).includes(x.id) || (x.rank || 1) <= maxTier);
      const hidTr = trs.length - visTrs.length;
      const allTr = [
        ...forged.map(x => ({ id: x.id, name: x.name, badge: x.tier, rank: BMYL.Constants.getForgeRank(x.tier), desc: x.desc, owned: true, hint: "已炉铸" })),
        ...visTrs.map(x => {
          const own = (s.ownedTreasures || []).includes(x.id);
          return { id: x.id, name: x.name, badge: `${x.rankLabel || "一品"}·${x.quality || "下品"}`, rank: x.rank || 1, desc: x.desc || "", owned: own, hint: `未获 · 坊市${x.price}/掉落` };
        })
      ].sort((a, b) => Number(b.owned) - Number(a.owned));
      const ownedTrCnt = forged.length + trs.filter(x => (s.ownedTreasures || []).includes(x.id)).length;
      body = `<p style="font-size:13px;color:var(--text-sub);">已穿戴：<strong>${eq.length}/4</strong>（当前境界最高催动 <strong>${maxTier} 品</strong>｜已获 <strong>${ownedTrCnt}</strong> 件${hidTr > 0 ? `，尚有 ${hidTr} 件高品法宝未显露` : ""}）。</p>
        <div class="card-grid-2" style="max-height:360px;overflow-y:auto;">
          ${allTr.map(t => {
            const on = eq.includes(t.id);
            const overRealm = (t.rank || 1) > maxTier;
            const canUse = t.owned && (on || !overRealm);
            return `<div class="craft-card" style="opacity:${t.owned && !overRealm ? 1 : 0.52};border-style:${t.owned ? "solid" : "dashed"};border-color:${on ? "var(--gold-bright)" : overRealm ? "rgba(226,90,72,0.4)" : "rgba(198,158,88,0.28)"};">
              <strong>${t.owned && !overRealm ? "" : "🔒 "}${t.name} <span class="tag-pill ${on ? "gold" : overRealm ? "ember" : t.owned ? "jade" : ""}">${t.badge}</span></strong>
              <small>${t.desc}</small>
              <div class="craft-foot">
                <small>${on ? "穿戴中" : overRealm ? `限${maxTier}品 · 破境催动` : t.owned ? "可穿戴" : t.hint}</small>
                <button class="jade-btn sm ${on || !canUse ? "" : "primary"}" data-tg-tr="${t.id}" data-on="${on ? 1 : 0}" ${canUse ? "" : "disabled"}>${on ? "卸下" : overRealm ? "境未至" : t.owned ? "穿戴" : "未获得"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>`;
    } else {
      const foods = (BMYL.Compendium && BMYL.Compendium.coreFoods) || [];
      body = `<p style="font-size:11.5px;color:var(--text-sub);">围炉烹制灵食，可直接从储物袋食用增益。</p>
        <div class="card-grid-2">
          ${foods.map(f => `<div class="craft-card">
            <strong>${f.name} <span class="tag-pill jade">出×${f.output || 1}</span></strong>
            <small>${f.desc}</small>
            <div class="craft-foot"><small>${(f.materials || []).map(([id,q]) => `${(BMYL.Catalog.items[id] && BMYL.Catalog.items[id].name) || id}×${q}`).join(" ")}</small><button class="jade-btn sm primary" data-cook="${f.id}">烹制</button></div>
          </div>`).join("")}
        </div>`;
    }
    this.open(`
      <div class="modal-head"><h3>⚔ 心法 · 法宝 · 灵食殿</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="filter-pills">
          <button class="filter-pill ${tab === "tech" ? "active" : ""}" data-gtab="tech">心法19部</button>
          <button class="filter-pill ${tab === "tr" ? "active" : ""}" data-gtab="tr">法宝穿戴</button>
          <button class="filter-pill ${tab === "food" ? "active" : ""}" data-gtab="food">灵食烹饪</button>
        </div>
        ${body}
      </div>`, true);
    document.querySelectorAll("[data-gtab]").forEach(b => b.addEventListener("click", () => { this.gearTab = b.dataset.gtab; this.openGear(app); }));
    document.querySelectorAll("[data-eq-tech]").forEach(b => b.addEventListener("click", () => {
      const r = BMYL.Turn.equipTech(s, b.dataset.eqTech); app.toast(r.msg, r.ok ? "good" : "bad"); app.renderAll(); this.openGear(app);
    }));
    document.querySelectorAll("[data-tg-tr]").forEach(b => b.addEventListener("click", () => {
      const r = b.dataset.on === "1" ? BMYL.Turn.unequipTreasure(s, b.dataset.tgTr) : BMYL.Turn.equipTreasure(s, b.dataset.tgTr);
      app.toast(r.msg, r.ok ? "good" : "bad"); app.renderAll(); this.openGear(app);
    }));
    document.querySelectorAll("[data-cook]").forEach(b => b.addEventListener("click", () => {
      const r = BMYL.Turn.cookFood(s, b.dataset.cook); app.toast(r.msg, r.ok ? "good" : "bad"); app.renderAll(); this.openGear(app);
    }));
  },

  // 🚩 宗门外交与攻伐
  openSectDiplomacy(app) {
    const s = app.state;
    const dip = s.diplomacy || {};
    this.open(`
      <div class="modal-head"><h3>✦ 宗门外交与攻伐 · 业力 ${s.karma.debt || 0}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <p style="font-size:12px;color:var(--text-sub);">互市增好感（30天冷却）、缔盟涨香火，征伐可掠夺巨资（90天冷却）但会<strong>加重业力令雷劫更凶</strong>！仅开放已踏足界域之势力。</p>
        <div class="card-grid-2">
          ${Object.entries(dip).map(([k, f]) => {
            const ok = BMYL.Turn.isFactionAccessible(s, k);
            return `<div class="craft-card" style="opacity:${ok ? 1 : 0.45};">
              <strong>${ok ? f.name : `🔒 ${f.world || "他界"}势力`} <span class="tag-pill ${!ok ? "" : f.allied ? "jade" : f.rel < 0 ? "red" : "gold"}">${!ok ? `需${f.world}` : f.allied ? "已结盟" : `关系 ${f.rel}`}</span></strong>
              <small>${ok ? f.desc : `踏入【${f.world || "他界"}】（Ch${f.minCh || 1}/Lv${f.minLv || 1}）后方可交涉。`}</small>
              <div class="craft-foot" style="gap:4px;flex-wrap:wrap;">
                <button class="jade-btn sm" data-dip-k="${k}" data-dip-a="trade" ${!ok ? "disabled" : ""}>互市</button>
                <button class="jade-btn sm primary" data-dip-k="${k}" data-dip-a="ally" ${(!ok || f.allied) ? "disabled" : ""}>结盟</button>
                <button class="jade-btn sm" data-dip-k="${k}" data-dip-a="raid" ${!ok ? "disabled" : ""}>征伐</button>
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>`, true);
    document.querySelectorAll("[data-dip-k]").forEach(b => b.addEventListener("click", () => {
      const r = BMYL.Turn.sectDiplomacyAction(s, b.dataset.dipK, b.dataset.dipA);
      app.toast(r.msg, r.ok ? "good" : "bad"); app.renderAll(); this.openSectDiplomacy(app);
    }));
  },

  // 🐾 灵宠三阶进化（灵宠 → 仙兽 → 仙宠终态）
  openPetEvo(app) {
    const s = app.state;
    const chains = (BMYL.Compendium && BMYL.Compendium.petEvoChains) || [];
    this.open(`
      <div class="modal-head"><h3>◈ 灵宠三阶进化（灵宠 → 仙兽 → 仙宠终态）</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <p style="font-size:12px;color:var(--text-sub);">当前持有道源：<strong>${s.ess}</strong>｜货币：<strong>${s.stones}</strong>｜已收服：<strong>${(s.pets || []).length}/8</strong></p>
        <div class="card-grid-2">
          ${chains.map(c => {
            const owned = (s.pets || []).includes(c.id);
            const stg = (s.petEvoStage && s.petEvoStage[c.id]) || 0;
            const curName = stg === 0 ? c.base : stg === 1 ? c.mid : c.final;
            const nextName = stg === 0 ? c.mid : stg === 1 ? c.final : "已达终态";
            return `<div class="craft-card" style="opacity:${owned ? 1 : 0.55};">
              <strong>${curName} <span class="tag-pill ${stg === 2 ? "gold" : "cyan"}">${owned ? `阶${stg + 1}/3` : "未收服"}</span></strong>
              <small>属性：${c.elem} · ${c.perk}\n进化：${nextName}</small>
              <div class="craft-foot">
                <small>${stg === 0 ? "需Lv15/道源12/币35" : stg === 1 ? "需Lv91/道源40/币150" : "圆满"}</small>
                <button class="jade-btn sm primary" data-evo-pet="${c.id}" ${(!owned || stg >= 2) ? "disabled" : ""}>进化</button>
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>`, true);
    document.querySelectorAll("[data-evo-pet]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.evolvePet(s, b.dataset.evoPet);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openPetEvo(app);
    }));
  },

  // 真·多波天劫 / 雷劫交互弹窗
  openTribulation(app, tb) {
    const s = app.state;
    const st = BMYL.Math.calcStats(s);
    const hasTal = Object.keys(s.items).some(id => s.items[id] > 0 && BMYL.Catalog.items[id] && BMYL.Catalog.items[id].cat === "talisman");
    const hasPill = Object.keys(s.items).some(id => s.items[id] > 0 && BMYL.Catalog.items[id] && BMYL.Catalog.items[id].cat === "pill");
    this.open(`
      <div class="modal-head"><h3>⛈️ ${tb.tierName} · 第 ${tb.wave}/${tb.maxWaves} 道天雷</h3></div>
      <div class="modal-body">
        <div class="stat-kv-grid">
          <div class="stat-kv"><small>当前气血</small><strong style="color:${s.hp < st.hpMax * 0.35 ? "var(--ember)" : "var(--jade-bright)"};">${s.hp}/${st.hpMax}</strong></div>
          <div class="stat-kv"><small>炉壁耐久</small><strong>${s.furnace.wall}</strong></div>
          <div class="stat-kv"><small>业力惩罚</small><strong>+${Math.round(tb.karmaPenalty * 100)}%</strong></div>
        </div>
        <div class="modal-story-text" style="max-height:130px;overflow-y:auto;font-size:12px;">${tb.logs.slice(-5).join("\n")}</div>
        <div class="modal-choices">
          <button class="event-choice-btn" data-tr-act="furnace"><strong>祭太清八卦炉吞雷护主</strong><small>耗炉壁8 · 减伤 62%</small></button>
          <button class="event-choice-btn" data-tr-act="talisman" ${hasTal ? "" : "disabled"}><strong>燃避雷/护身符</strong><small>${hasTal ? "耗1张符 · 减伤 75%" : "储物袋无符"}</small></button>
          <button class="event-choice-btn" data-tr-act="pill" ${hasPill ? "" : "disabled"}><strong>服丹稳心回元</strong><small>${hasPill ? "耗1枚丹 · 减伤 48% + 回血20%" : "储物袋无丹"}</small></button>
          <button class="event-choice-btn" data-tr-act="tank"><strong>肉身硬扛天雷淬体！</strong><small>全额雷伤（${tb.fatal ? "致命！高危！" : "轻度警示"}） · 筋骨+2 悟性+1</small></button>
          ${tb.trialKey === "dujie" ? `<button class="event-choice-btn" data-tr-act="sancai"><strong>兵解躲黑白无常转【散仙】</strong><small>危急保命 · 跌30%修为</small></button>` : ""}
        </div>
      </div>`, true);
    document.querySelectorAll("[data-tr-act]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.stepTribulation(s, b.dataset.trAct);
      app.renderAll();
      if (res.done) {
        this.close();
        app.toast(res.msg, res.passed ? "good" : "bad");
        if (res.died) this.openDeath(app);
        else if (res.passed && res.leapInfo) this.openLeapModal(app, res.leapInfo);
      } else {
        this.openTribulation(app, res.tribulation);
      }
    }));
  },

  // v5.0 破境质变贺报弹窗（清晰展示：战力 ×2.3 · 精力 +1 · 寿元翻倍 · 闭关倍速解锁！）
  openLeapModal(app, leap) {
    const fmt = (n) => BMYL.Constants.fmtNum(n);
    this.open(`
      <div class="modal-head"><h3>⚡ 破境质变 · 晋入【${leap.targetRealm}】！</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="stat-kv-grid" style="grid-template-columns:repeat(2,1fr);gap:10px;">
          <div class="stat-kv" style="border-color:var(--gold-bright);"><small>综合战力跃迁</small><strong style="color:var(--gold-bright);font-size:18px;">× ${leap.aRatio}</strong></div>
          <div class="stat-kv" style="border-color:var(--jade-bright);"><small>精力上限</small><strong style="color:var(--jade-bright);font-size:18px;">${fmt(leap.oldAp)} → ${fmt(leap.newAp)}</strong></div>
          <div class="stat-kv"><small>气血上限</small><strong>${fmt(leap.oldHp)} → ${fmt(leap.newHp)}</strong></div>
          <div class="stat-kv"><small>寿元大限</small><strong>${fmt(leap.oldLife)} → ${fmt(leap.newLife)} 岁</strong></div>
        </div>
        <div class="modal-story-text" style="margin-top:8px;">✦ 解锁闭关时间尺度：<strong>${leap.newSeclusion}</strong>${leap.convNote ? `\n✦ ${leap.convNote}` : ""}\n\n一境一重天！此刻再回头看昔日同阶强敌，已可碾压斩之！</div>
      </div>
      <div class="modal-foot"><button class="jade-btn primary" data-close-modal>长啸出关！</button></div>`);
  },

  openSettings(app) {
    const cfg = BMYL.State.getSettings();
    this.open(`
      <div class="modal-head"><h3>⚙ 游戏设置</h3><button class="modal-close" data-close-modal>×</button></div>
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
    this.openSimpleScroll(null, "⚡ 精力与恢复规则",
      "· **大数值精力池（随大境界质变）**：凡人 **100** → 炼气 **120** → **筑基 160** → **金丹 220** → **元婴 300** → **化神 400** → 上域 **520–960** → 仙界 **1150–4200** → 神界 **5000–10500**！\n· **按行动轻重消耗精力**：围炉夜话 **10** · 采药/温炉 **15** · 吐纳 **20** · 淬体 **25** · 外出历练 **35**。\n· **绝不静默自动过天！** 精力见底后无法继续行动，由你自主选择 **3 种恢复方式**：\n  1. **【休整调息】**：不耗精力，耗时 **3 天**，恢复 **50% 精力** + 回满血灵 + 清 1 层丹毒。\n  2. **【过 10 天】** 或 **【快进/闭关】**：推进时间并**回满 100% 精力**。\n  3. **服用丹药/灵食**：【回气丹 +45%】【回灵丹 +70%】【蕴灵丹 +90%】【灵谷糕 +25%】【赤檀灵茶 +30%】，不消耗天数！\n· 炼丹、炉铸、炉解、背包使用物品均**不消耗精力**！"
    );
  },

  openSkipMenu(app) {
    const s = app.state;
    const modes = BMYL.Constants.getSeclusionModes(s.level);
    const sp10 = BMYL.Math.calcCultSpeed(s).value;
    this.open(`
      <div class="modal-head"><h3>⏩ 闭关修炼 / 快进时间</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <p style="font-size:12.5px;color:var(--text-sub);">按当前境界时间尺度闭关（寿元真实流逝，同步结算药圃/香火/事件，遇重大抉择自动停下）！当前修速：<strong>${BMYL.Constants.fmtNum(sp10)}/10天</strong>。</p>
        <div class="card-grid-2">
          ${modes.map(m =>
            `<button class="event-choice-btn" data-seclude="${m.days}"><strong>闭关 ${m.label}</strong><small>${m.note} · 约+${BMYL.Constants.fmtNum(Math.round(sp10 * (m.days / 10) * 0.85))}修为</small></button>`
          ).join("")}
        </div>
      </div>`);
    document.querySelectorAll("[data-seclude]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.seclude(s, +b.dataset.seclude);
      this.close();
      app.renderAll();
      if (res.followup && res.followup.kind === "pact") this.openPactChoice(app);
      else if (res.followup && res.followup.kind === "combat") app.startCombat(res.followup.mobs, res.followup.meta || {});
      else if (res.followup && res.followup.kind === "event") this.openEvent(app, res.followup.data);
      else if (res.followup && res.followup.kind === "death") this.openDeath(app);
      else app.toast(res.msg, res.ok ? "good" : "bad");
    }));
  },

  openReplayMenu(app) {
    const allEntries = Object.entries(BMYL.Dialogue.SCENES);
    const seenList = allEntries.filter(([k]) => (app.state.seenScenes || []).includes(k));
    this.open(`
      <div class="modal-head"><h3>◇ 剧情回放（已阅 ${seenList.length}/${allEntries.length} 段）</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <p style="font-size:12.5px;color:var(--text-sub);">仅支持回看已亲历剧情，未触发章节随修行推进解锁（严禁提前剧透终战！）。</p>
        <div class="card-grid-2">
          ${seenList.length ? seenList.map(([k, sc]) => `
            <button class="event-choice-btn" data-replay="${k}">
              <strong>${sc.title}</strong><small>已阅 · ${sc.lines.length}句</small>
            </button>`).join("") : `<p style="color:var(--text-dim);">尚未经历剧情，推进主线后将在此收录！</p>`}
        </div>
      </div>`, true);
    document.querySelectorAll("[data-replay]").forEach(b => b.addEventListener("click", () => {
      this.close();
      BMYL.RenderStory.play(app, b.dataset.replay);
    }));
  },

  // 4 列格子化背包（全品类古风 SVG 图标，零方框 □、零现代胶囊！）
  openBag(app) {
    const s = app.state;
    const f = this.bagFilter;
    const cats = [["all","全部"],["pill","丹药"],["herb","灵草"],["core","内丹"],["ash","炉灰"],["talisman","灵符"],["other","其他"]];
    const entries = Object.entries(s.items).filter(([, q]) => q > 0).map(([id, q]) => ({ id, q, info: BMYL.Catalog.items[id] }))
      .filter(x => x.info && (f === "all" || x.info.cat === f || (f === "other" && !["pill","herb","ash","talisman","core"].includes(x.info.cat))));

    const minCells = 12;
    const blanks = Math.max(0, minCells - entries.length);

    this.open(`
      <div class="modal-head"><h3>❖ 储物袋</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="filter-pills">
          ${cats.map(([k, n]) => `<button class="filter-pill ${f === k ? "active" : ""}" data-bfilt="${k}">${n}</button>`).join("")}
        </div>
        <div class="bag-grid">
          ${entries.map(({ id, q, info }) => `
            <div class="bag-cell t${info.tier || 1}" data-bag-detail="${id}">
              <span class="bc-tier">${info.grade ? `${info.tier || 1}品·${info.grade}` : `${info.tier || 1}阶`}</span>
              <span class="bc-ico">${BMYL.Icons.itemIcon(info, 40)}</span>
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
        <div class="modal-head"><h3 style="display:flex;align-items:center;gap:8px;">${BMYL.Icons.itemIcon(info, 28)} ${info.name}</h3><button class="modal-close" data-close-modal>×</button></div>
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

  // 修士面板 + 完整三界 27 境 243 级阶梯（07 号圣经唯一口径！）
  openCharSheet(app) {
    const s = app.state;
    const st = BMYL.Math.calcStats(s);
    const band = BMYL.Math.getAgeBand(s.age, s.lifespan.max);
    this.open(`
      <div class="modal-head"><h3>☯ ${s.name} · 修士面板（${s.level}/${BMYL.Constants.MAX_LEVEL} 级）</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <span class="tag-pill gold">${BMYL.Math.getRealmLabel(s.level)}</span>
          <span class="tag-pill cyan">${s.root.name}</span>
          <span class="tag-pill jade">${s.constitution}</span>
          <span class="tag-pill">${s.age}/${s.lifespan.max}岁（${band.name}）</span>
          <span class="tag-pill ember">财露 ${s.exposure || 0}%</span>
          <span class="tag-pill purple">丹毒 ${s.status.pillToxin.toFixed(1)}/3</span>
          <span class="tag-pill gold">香火反哺 ${BMYL.Math.getIncenseMul(s)}×</span>
        </div>
        <div class="stat-kv-grid" style="grid-template-columns:repeat(6,1fr);">
          <div class="stat-kv"><small>力</small><strong>${BMYL.Constants.fmtNum(st.li)}</strong></div>
          <div class="stat-kv"><small>御</small><strong>${BMYL.Constants.fmtNum(st.yu)}</strong></div>
          <div class="stat-kv"><small>载</small><strong>${BMYL.Constants.fmtNum(st.zai)}</strong></div>
          <div class="stat-kv"><small>速</small><strong>${BMYL.Constants.fmtNum(st.su)}</strong></div>
          <div class="stat-kv"><small>神识</small><strong>${BMYL.Constants.fmtNum(st.shi)}</strong></div>
          <div class="stat-kv"><small>精力</small><strong>${BMYL.Constants.fmtNum(s.ap)}/${BMYL.Constants.fmtNum(s.apMax)}</strong></div>
        </div>
        <strong style="font-family:var(--font-title);color:var(--gold-bright);">◈ 百艺五道熟练度（种药 / 炼丹 / 炼器 / 制符 / 布阵）</strong>
        <div class="stat-kv-grid" style="grid-template-columns:repeat(5,1fr);">
          ${(BMYL.Constants.SKILL_MASTERY_DEFS || []).map(d => {
            const mr = BMYL.Constants.getMasteryRank((s.mastery && s.mastery[d.key]) || 0);
            return `<div class="stat-kv" style="border-color:rgba(123,227,190,0.35);">
              <small>${d.name} · ${mr.name}</small>
              <strong style="color:var(--jade-bright);font-size:13px;">${mr.xp}${mr.isMax ? "满" : `/${mr.nextXp}`}</strong>
              <small style="color:var(--gold-bright);">+${mr.bonusPct}%</small>
            </div>`;
          }).join("")}
        </div>
        <strong style="font-family:var(--font-title);color:var(--gold-bright);">◈ 三界二十七境总阶梯（每境 10 层，共 243 级 → 创世神）</strong>
        <div class="party-grid" style="grid-template-columns:repeat(auto-fill,minmax(122px,1fr));gap:6px;max-height:260px;overflow-y:auto;">
          ${BMYL.Constants.REALMS.filter(r => r.minLv > 0).map(r => {
            const cur = s.level >= r.minLv && s.level <= r.maxLv;
            const past = s.level > r.maxLv;
            return `<div class="stat-kv" style="border-color:${cur ? "var(--gold-bright)" : past ? "var(--jade)" : "rgba(198,158,88,0.2)"};opacity:${cur || past ? 1 : 0.58};">
              <small style="color:var(--cyan-bright,#7be3be);">${r.world || ""}</small>
              <strong style="color:${cur ? "var(--gold-bright)" : past ? "var(--jade-bright)" : "var(--text-sub)"};">${r.name}</strong>
              <small>Lv${r.minLv}–${r.maxLv}</small>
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
    const prof = BMYL.Turn.getTribulationProfile(s, trialKey);
    const hasPill = (s.items[t.pill] || 0) > 0;
    this.open(`
      <div class="modal-head"><h3>⛈️ 渡劫预告 · ${t.name}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="modal-story-text">${t.desc}\n\n即将降临：<strong>${prof.tierName}（共 ${prof.waves} 道天雷）</strong>！${prof.fatal ? "\n⚠ 高阶天罚！气血归零将真正【身死道消】！" : "\n低阶雷劫以警示与淬体为主。"}</div>
        <div class="stat-kv-grid">
          <div class="stat-kv"><small>目标境界</small><strong>${t.targetRealm}</strong></div>
          <div class="stat-kv"><small>破境丹</small><strong>${hasPill ? "已备" : "缺"}</strong></div>
          <div class="stat-kv"><small>雷道/业力罚</small><strong style="color:var(--ember);">${prof.waves}道 / +${Math.round(prof.karmaPenalty * 100)}%</strong></div>
        </div>
      </div>
      <div class="modal-foot">
        <button class="jade-btn" data-close-modal>再整备</button>
        <button class="jade-btn primary" id="btn-confirm-trial">引雷渡劫！</button>
      </div>`);
    document.getElementById("btn-confirm-trial").addEventListener("click", () => {
      const res = BMYL.Turn.startTribulation(s, trialKey);
      if (res.needHuafan) {
        this.openHuafanModal(app);
        app.toast(res.msg, "bad");
        return;
      }
      if (!res.ok) { app.toast(res.msg, "bad"); return; }
      this.openTribulation(app, res.tribulation);
    });
  },

  catMode: "grand",
  catGrandKey: "herb",
  catGrandRank: 0,
  catGrandQual: -1,
  catShowAll: false,
  openCatalog(app) {
    const s = app && app.state;
    const playerLv = s ? s.level : BMYL.Constants.MAX_LEVEL;
    const gl = BMYL.GrandLibrary;
    const comp = BMYL.Compendium;
    const mode = gl && this.catMode !== "lore" ? "grand" : "lore";
    const glTotal = gl ? gl.total : 0;
    const glOpen = gl ? gl.countUnlocked(playerLv) : 0;
    const loreTotal = comp ? comp.total : 0;
    let body = "";
    if (mode === "grand" && gl) {
      const maxLv = this.catShowAll ? 999 : playerLv;
      const list = gl.query({ cat: this.catGrandKey || "herb", rank: this.catGrandRank || 0, qual: this.catGrandQual, maxLv, limit: 60 });
      body = `
        <div class="filter-pills">
          ${gl.CATS.map(c => `<button class="filter-pill ${this.catGrandKey === c.key ? "active" : ""}" data-cgcat="${c.key}">${c.label} 360</button>`).join("")}
        </div>
        <div class="filter-pills">
          <button class="filter-pill ${!this.catGrandRank ? "active" : ""}" data-cgrank="0">全品</button>
          ${[1,2,3,4,5,6,7,8,9].map(r => `<button class="filter-pill ${this.catGrandRank === r ? "active" : ""}" data-cgrank="${r}">${gl.RANKS[r]}</button>`).join("")}
        </div>
        <div class="filter-pills">
          <button class="filter-pill ${this.catGrandQual === -1 ? "active" : ""}" data-cgqual="-1">全品质</button>
          ${gl.QUALS.map((q, qi) => `<button class="filter-pill ${this.catGrandQual === qi ? "active" : ""}" data-cgqual="${qi}">${q}</button>`).join("")}
          <button class="filter-pill ${this.catShowAll ? "active" : ""}" id="btn-cat-toggle-all">${this.catShowAll ? "当前: 全库预览" : "当前: 仅已激活"}</button>
        </div>
        <p style="font-size:12px;color:var(--text-sub);">Lv${playerLv} 已激活 <strong>${glOpen}/${glTotal}</strong> 件（每升 1 级自动激活新条目！当前页展示 ${list.length} 条）。</p>
        <div class="party-grid" style="max-height:300px;overflow-y:auto;">
          ${list.length ? list.map(e => `
            <div class="party-card" style="opacity:${e.unlockLv <= playerLv ? 1 : 0.5};">
              <strong>${e.unlockLv <= playerLv ? "" : "🔒 "}${e.name} <span class="tag-pill gold">${e.rankLabel}·${e.quality}</span></strong>
              <small style="color:var(--text-sub);">${e.desc}</small>
            </div>`).join("") : `<p style="color:var(--text-dim);">当前筛选条件下尚无已激活条目，可切换「预览全库」或继续升级解锁！</p>`}
        </div>`;
    } else {
      const cats = (comp && comp.categories) || ["灵草灵植"];
      const catLvGate = { "秘术禁术": 21, "仙宠终态": 91, "特殊灵体": 15, "符宝": 21 };
      const shownCats = this.catShowAll ? cats : cats.filter(c => playerLv >= (catLvGate[c] || 1));
      const tab = this.catalogTab && shownCats.includes(this.catalogTab) ? this.catalogTab : shownCats[0];
      const entries = ((comp && comp.entries) || []).filter(e => e.cat === tab);
      body = `
        <div class="filter-pills" style="max-height:92px;overflow-y:auto;">
          ${shownCats.map(c => {
            const cnt = ((comp && comp.entries) || []).filter(x => x.cat === c).length;
            return `<button class="filter-pill ${tab === c ? "active" : ""}" data-ctab="${c}">${c} ${cnt}</button>`;
          }).join("")}
          <button class="filter-pill ${this.catShowAll ? "active" : ""}" id="btn-cat-toggle-all">${this.catShowAll ? "当前: 全谱预览" : "当前: 仅已解锁类"}</button>
        </div>
        <div class="party-grid" style="max-height:320px;overflow-y:auto;">
          ${entries.map(e => `<div class="party-card"><strong>${e.name} <span class="tag-pill gold">${e.id}</span></strong><small style="color:var(--text-sub);">${(e.raw || []).filter(Boolean).slice(0, 4).join(" ｜ ")}</small></div>`).join("")}
        </div>`;
    }
    this.open(`
      <div class="modal-head"><h3>▦ 万宝全谱（大库 ${glTotal} 件 + 生灵谱 ${loreTotal} 条 = ${glTotal + loreTotal} 条）</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="filter-pills">
          <button class="filter-pill ${mode === "grand" ? "active" : ""}" data-cmode="grand">万宝大库 (${glOpen}/${glTotal})</button>
          <button class="filter-pill ${mode === "lore" ? "active" : ""}" data-cmode="lore">生灵异闻谱 (${loreTotal})</button>
        </div>
        ${body}
      </div>`, true);
    document.querySelectorAll("[data-cmode]").forEach(b => b.addEventListener("click", () => { this.catMode = b.dataset.cmode; this.openCatalog(app); }));
    document.querySelectorAll("[data-cgcat]").forEach(b => b.addEventListener("click", () => { this.catGrandKey = b.dataset.cgcat; this.openCatalog(app); }));
    document.querySelectorAll("[data-cgrank]").forEach(b => b.addEventListener("click", () => { this.catGrandRank = +b.dataset.cgrank; this.openCatalog(app); }));
    document.querySelectorAll("[data-cgqual]").forEach(b => b.addEventListener("click", () => { this.catGrandQual = +b.dataset.cgqual; this.openCatalog(app); }));
    document.getElementById("btn-cat-toggle-all")?.addEventListener("click", () => { this.catShowAll = !this.catShowAll; this.openCatalog(app); });
    document.querySelectorAll("[data-ctab]").forEach(b => b.addEventListener("click", () => { this.catalogTab = b.dataset.ctab; this.openCatalog(app); }));
  },

  openChronicle(app) {
    const md = BMYL.Chronicle.generateMarkdown(app.state);
    this.open(`
      <div class="modal-head"><h3>▤ 仙途传记 · 导出小说卷纲</h3><button class="modal-close" data-close-modal>×</button></div>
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
      <div class="modal-head"><h3>◈ 万炉同燃 · 终局三选一</h3></div>
      <div class="modal-body">
        <div class="modal-story-text">碧游尊陨落，归元源气与《太清天道炉谱》完本悬于掌心，由诸天至高【创世神】亲定三界未来：</div>
        <div class="modal-choices">
          <button class="event-choice-btn" data-end="xudeng"><strong>兜率重开 · 旧序复辟</strong><small>老君重坐兜率，削减索取，万年安宁</small></button>
          <button class="event-choice-btn" data-end="duanti"><strong>三界自治 · 断绝天梯</strong><small>斩断神/仙强控锁链，各自为政</small></button>
          <button class="event-choice-btn" data-end="gonglu" ${canGonglu ? "" : "disabled"}><strong>万炉同燃 · 众生共炉（真结局）</strong><small>${canGonglu ? "分火三界，再无废籍！" : "需四灵四同伴"}</small></button>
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
    const cause = s.diedCause || `寿元耗尽，寿至 ${s.age}/${s.lifespan.max} 岁，气血枯竭、炉火渐熄，坐化于此世。`;
    this.open(`
      <div class="modal-head"><h3>◈ ${s.diedCause ? "身死道消 · 魂飞魄散" : "寿元耗尽 · 力竭坐化"}</h3></div>
      <div class="modal-body"><div class="modal-story-text">${s.name}：${cause}\n\n前世遗泽已留给来世——重开新档可继承两成道源与资财！</div></div>
      <div class="modal-foot"><button class="jade-btn primary" id="btn-d-ok">转世重修（返回封面）</button></div>`);
    document.getElementById("btn-d-ok").addEventListener("click", () => {
      BMYL.State.saveLegacy({ name: s.name, stones: s.stones, ess: s.ess, ending: s.diedCause ? "身死道消" : "坐化" });
      this.close(); app.showScreen("title");
    });
  },

  openLoreOverview() {
    this.openSimpleScroll(null, "关于《炉天问道》v5.0",
      "· **v5.0 全新重构数值与节奏**：人界破境瞬涨 **×2.30**（起点对起点 **×4.40**），上域 **×1.85**，仙神界 **×1.32–1.38**，零经验倒挂、全程安全整数！\n· **大数值精力池 + 绝不静默过天**：凡人 **100** → 炼气 **120** → 筑基 **160** → 金丹 **220** → … → 神帝 **10500**；行动按轻重扣 **10–35**，耗尽后需【休整调息 / 过10天 / 服回气丹】恢复！\n· **完整丹师 1–9 品**：神魂 + 本界货币阶梯考费 + 实考门槛（1品丹徒 → 9品丹帝）！\n· **战斗压制与标准回合**：同境小怪 ~2 回合（压一境瞬秒）、Boss ~6–8 回合酣战！\n· **严格三界门禁 + 起承转合小说推进 + 全品类古风 SVG 图标**！"
    );
  }
};
