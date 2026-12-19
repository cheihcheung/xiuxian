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

  // 正典创角（支持玩家自定义输入主角姓名 + 快捷模板！）
  openCanonCreator(app) {
    const presets = ["沈渡", "陈凡", "陆尘", "苏牧", "江离", "林渊"];
    this.open(`
      <div class="modal-head"><h3>✦ 凝魂入世 · 自定义主角名</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <p style="font-size:12px;color:var(--text-sub);">所有剧情对白、头像首字、战斗战报与小说传记都将自动替换为你的姓名（最多 8 字）。</p>
        <input class="creator-input" id="canon-name-input" value="沈渡" maxlength="8" placeholder="请输入你的道号/姓名…" />
        <div class="filter-pills" style="margin-top:8px;">
          ${presets.map(n => `<button class="filter-pill" data-pick-cname="${n}">${n}</button>`).join("")}
        </div>
        <div class="modal-story-text" style="font-size:12px;margin-top:6px;">身份：青芜宗 108 号杂役 · 五行杂灵根（废籍无监控）\n开局：验脉退婚 → 踢炉滴血认主 → 太上老君残魂苏醒 → 30天交丹之约</div>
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
      const name = (inp?.value || "沈渡").trim().slice(0, 8) || "沈渡";
      app.state = BMYL.State.createCanonState(name);
      BMYL.State.save(app.state, true);
      this.close();
      app.enterGame();
    };
    document.getElementById("btn-canon-go").addEventListener("click", go);
    inp?.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); });
  },

  // 卷一核心：三十日交丹之约双抉择弹窗
  openPactChoice(app) {
    const s = app.state;
    const need = s.pact.targetQty || 10;
    const have = s.items[s.pact.targetItem] || 0;
    this.open(`
      <div class="modal-head"><h3>◈ 三十日交丹之约 · 抉择时刻</h3></div>
      <div class="modal-body">
        <div class="modal-story-text">周衍带执事上门逼债，索要 <strong>${need} 枚回春丹</strong>（你当前持有 <strong>${have}</strong> 枚）。\n\n此刻决定青芜宗命运，也决定你的财露风险：</div>
        <div class="modal-choices">
          <button class="event-choice-btn" data-pact="face" ${have < need ? "disabled" : ""}><strong>当众拍出丹纹极品狠打脸！</strong><small>耗丹×${need} · 声望+30 · 灵石+30 · 财露+35（小心截杀！）</small></button>
          <button class="event-choice-btn" data-pact="hide" ${have < need ? "disabled" : ""}><strong>只交上品丹藏拙过关</strong><small>耗丹×${need} · 灵石+12 · 财露仅+6（稳妥潜伏）</small></button>
          <button class="event-choice-btn" data-pact="pay"><strong>暂缺丹药 · 忍痛赔灵石保山门</strong><small>赔最多18灵石 · 卧薪尝胆</small></button>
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

  // 四界拍卖行（寄售高价 / 多轮竞价博弈 / 老君暗指捡漏 / 黑吃黑伏笔）
  openAuction(app) {
    const s = app.state;
    const curName = BMYL.Constants.getCurrencyName(s.level);
    const canSellDan = (s.items["DAN-001"] || 0) >= 1;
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
      <div class="modal-head"><h3>🏛️ 坊市拍卖行 · ${curName} ${s.stones} · 财露 ${s.exposure || 0}%</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        ${bidPanel}
        <div class="item-card-row" style="border-color:rgba(230,179,85,0.5);">
          <div><strong>寄售极品·青芜回春丹</strong><small>比药铺贵数倍，但财露+16（过高散场触发黑吃黑！）</small></div>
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
    const maxTier = Math.min(9, Math.max(2, Math.ceil(s.level / 10) + 1));
    const tab = this.marketTab || "buy";
    const tFilt = this.marketTier || 1;
    let body = "";
    if (tab === "scrolls") {
      const allSc = Object.values(BMYL.Catalog.SCROLLS || {}).filter(sc => (sc.tier || 1) <= maxTier + 1);
      const curName = BMYL.Constants.getCurrencyName(s.level);
      body = `
        <p style="font-size:11.5px;color:var(--text-sub);">参悟玉简永久掌握对应丹方 / 符方 / 阵图，并提升神魂+1！当前已悟 <strong>${(s.unlockedRecipes || []).length}</strong> 部。</p>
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
                <small>${p} 灵石｜有 ${s.items[it.id] || 0}</small>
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
              <small>回收 ${sellP} 灵石</small>
              <button class="jade-btn sm" data-sell-id="${id}">出售×1</button>
            </div>
          </div>`;
        }).join("")}
      </div>` : `<p style="color:var(--text-dim);">暂无可售之物。</p>`;
    }
    this.open(`
      <div class="modal-head"><h3>⚖️ 云梦坊市 · 灵石 ${s.stones}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="filter-pills">
          <button class="filter-pill ${tab === "buy" ? "active" : ""}" data-mtab="buy">采购物资</button>
          <button class="filter-pill ${tab === "scrolls" ? "active" : ""}" data-mtab="scrolls">玉简坊</button>
          <button class="filter-pill ${tab === "sell" ? "active" : ""}" data-mtab="sell">变现出售</button>
        </div>
        ${body}
      </div>`, true);
    document.querySelectorAll("[data-mtab]").forEach(b => b.addEventListener("click", () => { this.marketTab = b.dataset.mtab; this.openMarket(app); }));
    document.querySelectorAll("[data-mtier]").forEach(b => b.addEventListener("click", () => { this.marketTier = +b.dataset.mtier; this.openMarket(app); }));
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
    this.open(`
      <div class="modal-head"><h3>🏛️ 丹师公会 · 当前 ${s.alchemistRank ? `${s.alchemistRank}品` : "未认证"}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <p style="font-size:12px;color:var(--text-sub);">炼丹师品阶由<strong>神念（神魂）</strong>硬性定品！当前神魂：<strong>${s.body.神魂}</strong>。</p>
        <div class="card-grid-2">
          ${BMYL.Constants.ALCHEMIST_RANKS.map(r => {
            const done = (s.alchemistRank || 0) >= r.rank;
            const locked = r.rank > (s.alchemistRank || 0) + 1;
            return `<div class="craft-card" style="opacity:${locked ? 0.55 : 1};">
              <strong>${r.name} <span class="tag-pill gold">${r.stonesFee}灵石</span></strong>
              <small>${r.desc}</small>
              <div class="craft-foot">
                <small>需神魂 ≥ ${r.spiritReq}</small>
                <button class="jade-btn sm primary" data-cert="${r.rank}" ${(done || locked) ? "disabled" : ""}>${done ? "已证" : "认证"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>`, true);
    document.querySelectorAll("[data-cert]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.certifyAlchemist(s, +b.dataset.cert);
      app.toast(res.msg, res.ok ? "good" : "bad"); app.renderAll(); this.openAlchemistGuild(app);
    }));
  },

  // 限级历练秘境谷（严格等级门禁！）
  openSecretValleys(app) {
    const s = app.state;
    this.open(`
      <div class="modal-head"><h3>⛰️ 限级秘境谷 · 当前 Lv${s.level}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <p style="font-size:12px;color:var(--text-sub);">严格遵循修仙门禁，超阶禁止入内！产出对应年份<strong>兽核内丹</strong>与稀有灵草。</p>
        <div class="card-grid-2">
          ${BMYL.Constants.SECRET_VALLEYS.map(v => {
            const inRange = s.level >= v.minLv && s.level <= v.maxLv;
            return `<div class="craft-card" style="opacity:${inRange ? 1 : 0.55};">
              <strong>${v.name} <span class="tag-pill ${inRange ? "jade" : "red"}">Lv${v.minLv}–${v.maxLv}</span></strong>
              <small>${v.desc}</small>
              <div class="craft-foot">
                <small>入谷 ${v.costStones} 灵石</small>
                <button class="jade-btn sm primary" data-valley="${v.id}" ${!inRange ? "disabled" : ""}>${inRange ? "进谷" : "禁入"}</button>
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>`, true);
    document.querySelectorAll("[data-valley]").forEach(b => b.addEventListener("click", () => {
      const res = BMYL.Turn.enterSecretValley(s, b.dataset.valley);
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
      <div class="modal-head"><h3>🗼 地火炼气塔 · 当前最高 ${s.pagodaBest || 0}/9 层</h3><button class="modal-close" data-close-modal>×</button></div>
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
    this.open(`
      <div class="modal-head"><h3>⚔️ 强榜擂台 · 已胜 ${(s.arenaBeaten || []).length}/${BMYL.Constants.ARENA_RANKINGS.length}</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="card-grid-2">
          ${BMYL.Constants.ARENA_RANKINGS.map(r => {
            const done = (s.arenaBeaten || []).includes(r.rank);
            return `<div class="craft-card" style="opacity:${done ? 0.65 : 1};">
              <strong>第${r.rank}名 · ${r.name} <span class="tag-pill gold">Lv${r.lv}</span></strong>
              <small>${r.desc}</small>
              <div class="craft-foot">
                <small>灵石+${r.rewardStones} · 香火+${r.rewardIncense}</small>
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
          <button class="event-choice-btn" id="m-bag"><strong>🎒 储物袋</strong><small>4列格子</small></button>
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
      if (res.followup && res.followup.kind === "pact") this.openPactChoice(app);
      else if (res.followup && res.followup.kind === "combat") app.startCombat(res.followup.mobs, res.followup.meta || {});
      else if (res.followup && res.followup.kind === "event") this.openEvent(app, res.followup.data);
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
    const cats = [["all","全部"],["pill","丹药"],["herb","灵草"],["core","内丹"],["ash","炉灰"],["talisman","灵符"],["other","其他"]];
    const icoMap = { pill: "💊", herb: "🌿", ash: "⚱️", talisman: "📜", food: "🍵", mat: "🪨", core: "💎" };
    const entries = Object.entries(s.items).filter(([, q]) => q > 0).map(([id, q]) => ({ id, q, info: BMYL.Catalog.items[id] }))
      .filter(x => x.info && (f === "all" || x.info.cat === f || (f === "other" && !["pill","herb","ash","talisman","core"].includes(x.info.cat))));

    const minCells = 12;
    const blanks = Math.max(0, minCells - entries.length);

    this.open(`
      <div class="modal-head"><h3>🎒 储物袋</h3><button class="modal-close" data-close-modal>×</button></div>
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

  // 修士面板 + 完整四界 24 境 240 级阶梯（07 号圣经唯一口径！）
  openCharSheet(app) {
    const s = app.state;
    const st = BMYL.Math.calcStats(s);
    const band = BMYL.Math.getAgeBand(s.age, s.lifespan.max);
    this.open(`
      <div class="modal-head"><h3>🧬 ${s.name} · 修士面板（${s.level}/${BMYL.Constants.MAX_LEVEL} 级）</h3><button class="modal-close" data-close-modal>×</button></div>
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
          <div class="stat-kv"><small>力</small><strong>${st.li}</strong></div>
          <div class="stat-kv"><small>御</small><strong>${st.yu}</strong></div>
          <div class="stat-kv"><small>载</small><strong>${st.zai}</strong></div>
          <div class="stat-kv"><small>速</small><strong>${st.su}</strong></div>
          <div class="stat-kv"><small>神识</small><strong>${st.shi}</strong></div>
          <div class="stat-kv"><small>悟性</small><strong>${st.wu}</strong></div>
        </div>
        <strong style="font-family:var(--font-title);color:var(--gold-bright);">◈ 四界二十四境总阶梯（每境 10 层，共 240 级 → 天道主宰）</strong>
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
      if (res.needHuafan) {
        this.openHuafanModal(app);
        app.toast(res.msg, "bad");
        return;
      }
      this.close(); app.toast(res.msg, res.passed ? "good" : "bad"); app.renderAll();
    });
  },

  openCatalog() {
    const tab = this.catalogTab || "herb";
    const items = Object.values(BMYL.Catalog.items);
    const counts = {
      herb: items.filter(i => i.cat === "herb").length,
      pill: items.filter(i => i.cat === "pill").length,
      talisman: items.filter(i => i.cat === "talisman").length,
      mat: items.filter(i => i.cat === "mat" || i.cat === "core").length,
      zh: (BMYL.Catalog.FORMATIONS || []).length + (BMYL.Catalog.TALISMAN_TREASURES || []).length
    };
    let grid = "";
    if (tab === "furnace") {
      grid = BMYL.Catalog.FURNACE_BOOK.map(f => `<div class="party-card"><strong>${f.name}</strong><small class="tag-pill">${f.tier}</small><small style="color:var(--text-sub);">${f.desc}</small></div>`).join("");
    } else if (tab === "flame") {
      grid = BMYL.Catalog.FLAMES.map(f => `<div class="party-card"><strong>${f.name}</strong><small class="tag-pill ember">${f.kind}</small><small style="color:var(--text-sub);">${f.desc}</small></div>`).join("");
    } else if (tab === "zh") {
      grid = (BMYL.Catalog.TALISMAN_TREASURES || []).map(x => `<div class="party-card"><strong>${x.name}</strong><small class="tag-pill gold">符宝 · ${x.grade}</small><small style="color:var(--text-sub);">${x.desc}</small></div>`).join("")
        + (BMYL.Catalog.FORMATIONS || []).map(x => `<div class="party-card"><strong>${x.name}</strong><small class="tag-pill cyan">${x.tier}阶阵 · ${x.grade}</small><small style="color:var(--text-sub);">${x.desc}</small></div>`).join("");
    } else {
      const list = items.filter(i => tab === "mat" ? (i.cat === "mat" || i.cat === "core") : i.cat === tab);
      grid = list.map(i => `<div class="party-card"><strong>${i.name}</strong><small class="tag-pill gold">${i.tier || 1}阶 · ${i.grade || "下~极品"}</small><small style="color:var(--text-sub);">${(i.desc || "").slice(0, 62)}</small></div>`).join("");
    }
    this.open(`
      <div class="modal-head"><h3>📚 万宝图鉴（共 ${items.length} 件物品 + ${counts.zh} 符宝/阵法）</h3><button class="modal-close" data-close-modal>×</button></div>
      <div class="modal-body">
        <div class="filter-pills">
          <button class="filter-pill ${tab === "herb" ? "active" : ""}" data-ctab="herb">灵草 ${counts.herb}</button>
          <button class="filter-pill ${tab === "pill" ? "active" : ""}" data-ctab="pill">丹药 ${counts.pill}</button>
          <button class="filter-pill ${tab === "talisman" ? "active" : ""}" data-ctab="talisman">灵符 ${counts.talisman}</button>
          <button class="filter-pill ${tab === "mat" ? "active" : ""}" data-ctab="mat">灵材/内丹 ${counts.mat}</button>
          <button class="filter-pill ${tab === "zh" ? "active" : ""}" data-ctab="zh">符宝/阵法 ${counts.zh}</button>
          <button class="filter-pill ${tab === "furnace" ? "active" : ""}" data-ctab="furnace">百炉谱</button>
          <button class="filter-pill ${tab === "flame" ? "active" : ""}" data-ctab="flame">焰谱</button>
        </div>
        <div class="party-grid" style="max-height:340px;overflow-y:auto;">${grid}</div>
      </div>`, true);
    document.querySelectorAll("[data-ctab]").forEach(b => b.addEventListener("click", () => { this.catalogTab = b.dataset.ctab; this.openCatalog(); }));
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
      <div class="modal-head"><h3>◈ 万炉同燃 · 终局三选一</h3></div>
      <div class="modal-body">
        <div class="modal-story-text">晦天神帝陨落，归元源气与《太清天道炉谱》完本悬于掌心，由诸天至高【天道主宰】亲定四界未来：</div>
        <div class="modal-choices">
          <button class="event-choice-btn" data-end="xudeng"><strong>兜率重开 · 旧序复辟</strong><small>老君重坐兜率，削减索取，万年安宁</small></button>
          <button class="event-choice-btn" data-end="duanti"><strong>四界自治 · 断绝天梯</strong><small>斩断神/仙强控锁链，各自为政</small></button>
          <button class="event-choice-btn" data-end="gonglu" ${canGonglu ? "" : "disabled"}><strong>万炉同燃 · 众生共炉（真结局）</strong><small>${canGonglu ? "分火四界，再无废籍！" : "需四灵四同伴"}</small></button>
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
      <div class="modal-head"><h3>◈ 寿元耗尽 · 力竭坐化</h3></div>
      <div class="modal-body"><div class="modal-story-text">${s.name}未能赶在大限之前突破境界，寿至 <strong>${s.age}/${s.lifespan.max} 岁</strong>，气血枯竭、炉火渐熄，坐化于此世。\n\n前世遗泽已留给来世——重开新档可继承两成道源与资财！</div></div>
      <div class="modal-foot"><button class="jade-btn primary" id="btn-d-ok">转世重修（返回封面）</button></div>`);
    document.getElementById("btn-d-ok").addEventListener("click", () => {
      BMYL.State.saveLegacy({ name: s.name, stones: s.stones, ess: s.ess, ending: "坐化" });
      this.close(); app.showScreen("title");
    });
  },

  openLoreOverview() {
    this.openSimpleScroll(null, "关于《炉天问道》v3.0",
      "· **正统四界 24 境 × 10 层 = 240 级**：人界（炼气→化神）→ 灵界（炼虚→渡劫/散仙）→ 仙界（人仙→仙帝）→ 神界（神人→神帝）→ **天道主宰**！\n· **自定义主角姓名**：开局自由输入道号/姓名，全部对白、头像首字、战报、传记实时替换！\n· **核心融合玩法**：太上老君残魂魂力条、灰团器灵搭档、财露值与黑吃黑截杀、随身炉中界避祸、炉影重铸（倍化提纯禁套娃）、30天交丹倒计时双抉择、5人小队（4位道侣+谢观澜）、极境神识、坊市拍卖行、宗门香火反哺与祭灵养成！\n· **三端全适配**：电脑宽屏、手机竖屏、手机横屏皆清晰流畅！"
    );
  }
};
