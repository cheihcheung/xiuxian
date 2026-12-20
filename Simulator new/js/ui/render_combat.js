/* 灵台视界战斗舞台渲染器（《仙剑奇侠传 / 伏魔记》经典斜阵对峙风格！） */
window.BMYL = window.BMYL || {};

BMYL.RenderCombat = function (app) {
  const host = document.getElementById("view-combat");
  const c = app.combat;
  if (!c) { host.innerHTML = ""; return; }

  const active = BMYL.Combat.getActiveUnit(c);
  const actor = active && active.side === "ally" ? c.allies.find(a => a.id === active.id) : null;
  const sup = c.enemies.find(e => e.isSuppressor);
  const loc = BMYL.Constants.LOCATIONS.find(l => l.id === app.state.location) || BMYL.Constants.LOCATIONS[0];

  const turnOrderHtml = c.turnQueue.slice(0, 6).map((u, i) => `
    <span class="turn-chip ${u.side} ${i === 0 ? "active" : ""}">${u.name}</span>
  `).join("");

  // 敌方右侧斜阵（全身立绘面向左 + 脚下阴影/锁定阵环 + 头顶意图与血条！）
  const enemySlots = [
    { x: 74, y: 40 },
    { x: 84, y: 58 },
    { x: 63, y: 54 },
    { x: 76, y: 72 }
  ];
  const enemiesHtml = c.enemies.map((e, idx) => {
    const pos = enemySlots[idx % enemySlots.length];
    const hpPct = e.isSuppressor ? 100 : Math.round((e.hp / Math.max(1, e.hpMax)) * 100);
    const pips = Array.from({ length: e.breakMax }, (_, i) => `<span class="break-pip ${i < e.breakCur ? "filled" : ""}"></span>`).join("");
    const sel = idx === c.selectedEnemyIdx && e.hp > 0;
    const fmt = (n) => BMYL.Constants.fmtNum(n);
    return `
      <div class="rpg-unit rpg-enemy ${sel ? "selected" : ""} ${e.hp <= 0 ? "dead" : ""} ${e.brokenTurns > 0 ? "broken" : ""}"
           style="left:${pos.x}%; top:${pos.y}%;" data-enemy-idx="${idx}">
        <div class="rpg-enemy-hud">
          ${e.hp > 0 && e.intent ? `<span class="intent-banner ${e.intent.type === "charge" ? "charge" : ""}">意图：${e.intent.label}</span>` : ""}
          <div class="rpg-name-line">
            <strong>${e.name}</strong>
            <span class="tag-pill red">弱:${e.weak}</span>
          </div>
          <div class="rpg-hp-bar"><div class="rpg-hp-fill" style="width:${hpPct}%"></div><span>${e.isSuppressor ? "压制者" : `${fmt(e.hp)}/${fmt(e.hpMax)}`}</span></div>
          <div class="break-pips" title="破绽槽">${pips}</div>
        </div>
        <div class="rpg-sprite-wrap ${e.isBoss ? "boss" : ""}">
          ${BMYL.Icons.enemySprite(e.elem, e.name, e.isBoss)}
        </div>
        <div class="rpg-pedestal ${sel ? "target-ring" : ""}"></div>
      </div>`;
  }).join("");

  // 我方左侧斜阵（主角/道侣站左边，英姿面向右！）
  const allySlots = [
    { x: 36, y: 54 },
    { x: 25, y: 44 },
    { x: 22, y: 66 },
    { x: 13, y: 55 },
    { x: 42, y: 72 }
  ];
  const alliesHtml = c.allies.map((a, idx) => {
    const pos = allySlots[idx % allySlots.length];
    const isAct = actor && actor.id === a.id && !c.ended;
    const compDef = BMYL.Story.COMPANIONS.find(x => x.id === a.id);
    return `
      <div class="rpg-unit rpg-ally ${isAct ? "active-actor" : ""} ${a.dead ? "dead" : ""} ${a.shield > 0 ? "shielded" : ""}"
           style="left:${pos.x}%; top:${pos.y}%;" data-ally-id="${a.id}">
        ${isAct ? `<span class="rpg-act-badge">行动</span>` : ""}
        <div class="rpg-ally-name">${a.name}${a.shield > 0 ? ` <small>盾${a.shield}</small>` : ""}</div>
        <div class="rpg-sprite-wrap hero">
          ${BMYL.Icons.heroSprite(a.id, compDef ? compDef.color : "#e6b355")}
        </div>
        <div class="rpg-pedestal ally ${isAct ? "act-ring" : ""}"></div>
      </div>`;
  }).join("");

  // 底部左栏：经典《仙剑》全队状态牌
  const partyStripHtml = c.allies.map(a => {
    const hpPct = Math.round((a.hp / Math.max(1, a.hpMax)) * 100);
    const qiPct = Math.round((a.qi / Math.max(1, a.qiMax)) * 100);
    const isAct = actor && actor.id === a.id && !c.ended;
    const compDef = BMYL.Story.COMPANIONS.find(x => x.id === a.id);
    return `
      <div class="rpg-stat-card ${isAct ? "active" : ""} ${a.dead ? "dead" : ""}">
        <div class="rpg-stat-head">
          <div class="rpg-mini-av">${BMYL.Icons.avatar(a.id, compDef ? compDef.color : "#e6b355", a.isPlayer ? app.state.name : "")}</div>
          <strong>${a.name}</strong>
          <span class="tag-pill ${a.shield > 0 ? "gold" : "jade"}">${a.shield > 0 ? `盾${a.shield}` : a.elem}</span>
        </div>
        <div class="mini-bar hp"><span class="bar-label">血</span><div class="bar-track"><div class="bar-fill" style="width:${hpPct}%"></div></div><span class="bar-val">${BMYL.Constants.fmtNum(a.hp)}/${BMYL.Constants.fmtNum(a.hpMax)}</span></div>
        <div class="mini-bar qi"><span class="bar-label">灵</span><div class="bar-track"><div class="bar-fill" style="width:${qiPct}%"></div></div><span class="bar-val">${BMYL.Constants.fmtNum(a.qi)}/${BMYL.Constants.fmtNum(a.qiMax)}</span></div>
      </div>`;
  }).join("");

  let dockRightHtml = "";
  if (c.ended) {
    dockRightHtml = `
      <div class="rpg-end-bar">
        <strong style="font-family:var(--font-title);font-size:18px;color:${c.result === "win" ? "var(--gold-bright)" : "var(--cinnabar-bright)"};">
          ${c.result === "win" ? "◈ 灵台凯旋！敌势已散。" : "◈ 力竭暂退，重整再战。"}
        </strong>
        <button class="jade-btn primary" id="btn-combat-exit">炉火收拢 · 返回</button>
      </div>`;
  } else if (actor) {
    const skBtns = actor.skills.map(sk => `
      <button class="skill-btn" data-cact="skill" data-skey="${sk.key}" ${(sk.qiCost || 0) > actor.qi || (sk.fireCost || 0) > c.furnaceFire ? "disabled" : ""}>
        <strong>${sk.name}</strong>
        <small>${sk.desc}${sk.qiCost ? ` · 灵${sk.qiCost}` : ""}${sk.fireCost ? ` · 火${sk.fireCost}` : ""}</small>
      </button>`).join("");

    dockRightHtml = `
      <div class="rpg-cmd-head">
        <span>当前行动：<strong style="color:var(--gold-bright)">${actor.name}</strong></span>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <span class="tag-pill ember">炉火 ${c.furnaceFire}/5</span>
          <span class="tag-pill gold">同心 ${c.heartSync}/100</span>
          <span class="tag-pill cyan">护罩 ${c.shieldUsesLeft}</span>
          <button class="jade-btn sm" id="btn-combat-flee">撤退</button>
        </div>
      </div>
      <div class="rpg-cmd-grid">
        ${skBtns}
        <button class="skill-btn furnace" data-cact="furnace_jie">
          <strong>炉解残韵</strong><small>炉火+2 · 录敌招</small>
        </button>
        <button class="skill-btn furnace" data-cact="furnace_shield" ${c.shieldUsesLeft <= 0 ? "disabled" : ""}>
          <strong>护印·炉天罩</strong><small>全队护盾 · 载+20</small>
        </button>
        <button class="skill-btn furnace" data-cact="fusion_fire" ${(Math.max((app.state.flames || []).length, (app.state.fusedFlames || []).length) < 2 || c.furnaceFire < 2) ? "disabled" : ""}>
          <strong>八卦融火印</strong><small>${Math.max((app.state.flames || []).length, (app.state.fusedFlames || []).length)}色融火 · 耗2火</small>
        </button>
        <button class="skill-btn coop" data-cact="domain_strike" ${(!app.state.spiritAttack || !app.state.spiritAttack.huafanDone) ? "disabled" : ""}>
          <strong>${app.state.spiritAttack && app.state.spiritAttack.huafanDone ? (app.state.spiritAttack.domain === "life" ? "生之意境" : app.state.spiritAttack.domain === "flame" ? "炉火焚念" : "惊神破妄") : "意境·未悟"}</strong><small>无视甲精神攻</small>
        </button>
        <button class="skill-btn coop" data-cact="extreme_spirit" ${(!app.state.spiritAttack || !app.state.spiritAttack.extremeUnlocked || c.extremeUsed) ? "disabled" : ""}>
          <strong>极境神识</strong><small>${app.state.level >= 41 ? "道域易反噬" : "无视甲保命"}</small>
        </button>
        <button class="skill-btn coop" data-cact="coop" ${c.heartSync < 100 ? "disabled" : ""}>
          <strong>合契 · 炉火丹心</strong><small>同心100全屏</small>
        </button>
        <button class="skill-btn guard" data-cact="guard">
          <strong>守御调息</strong><small>减伤50% 回灵</small>
        </button>
      </div>`;
  }

  host.innerHTML = `
    <div class="combat-shell rpg-mode">
      <div class="combat-topbar">
        <div style="display:flex;align-items:center;gap:10px;">
          <strong style="font-family:var(--font-title);color:var(--gold-bright);font-size:16px;">⚔ ${loc.name} · 灵台交锋</strong>
          <span class="tag-pill gold">第 ${c.round} 回合</span>
          ${sup ? `<span class="tag-pill red">撑过 ${sup.surviveTurns} 回合即胜</span>` : ""}
        </div>
        <div class="turn-order-strip">
          <small style="color:var(--text-dim);margin-right:4px;">行动轴</small>
          ${turnOrderHtml}
        </div>
      </div>

      <div class="rpg-arena">
        ${BMYL.Icons.combatBackdrop(loc.cls)}
        <div class="rpg-log-banner">◈ ${c.log[0] || "杀气涌动，灵阵展开！"}</div>
        <div class="rpg-units-layer">
          ${enemiesHtml}
          ${alliesHtml}
        </div>
      </div>

      <div class="rpg-bottom-panel">
        <div class="rpg-party-strip">${partyStripHtml}</div>
        <div class="rpg-cmd-wrap">${dockRightHtml}</div>
      </div>
    </div>`;

  // 绑定点击敌方立绘锁定目标
  host.querySelectorAll("[data-enemy-idx]").forEach(el => {
    el.addEventListener("click", () => {
      const idx = +el.dataset.enemyIdx;
      if (c.enemies[idx] && c.enemies[idx].hp > 0) {
        c.selectedEnemyIdx = idx;
        BMYL.RenderCombat(app);
      }
    });
  });

  // 绑定技能指令（带瞬移冲锋 + 受击震颤 + 粒子爆裂特效！）
  host.querySelectorAll("[data-cact]").forEach(btn => {
    btn.addEventListener("click", () => {
      const allyEl = host.querySelector(".rpg-ally.active-actor");
      if (allyEl) allyEl.classList.add("rpg-lunge");
      const fx = BMYL.Combat.playerAct(app.state, c, btn.dataset.cact, btn.dataset.skey);
      fx.forEach((ev, i) => {
        setTimeout(() => {
          BMYL.VFX.floatText(ev.text, ev.cls, ev.side === "enemy" ? 72 : 28, 34 + (i % 3) * 10);
          if (ev.cls === "crit" || ev.cls === "bad") BMYL.VFX.shake();
        }, i * 110);
      });
      BMYL.VFX.burst(window.innerWidth * 0.72, window.innerHeight * 0.44, "255,190,92", 18);
      setTimeout(() => app.renderAll(), 180);
    });
  });

  const flee = document.getElementById("btn-combat-flee");
  if (flee) flee.addEventListener("click", () => app.exitCombat(false));
  const exit = document.getElementById("btn-combat-exit");
  if (exit) exit.addEventListener("click", () => app.exitCombat(true));
};
