/* 灵台视界战斗舞台渲染器 */
window.BMYL = window.BMYL || {};

BMYL.RenderCombat = function (app) {
  const host = document.getElementById("view-combat");
  const c = app.combat;
  if (!c) { host.innerHTML = ""; return; }

  const active = BMYL.Combat.getActiveUnit(c);
  const actor = active && active.side === "ally" ? c.allies.find(a => a.id === active.id) : null;
  const sup = c.enemies.find(e => e.isSuppressor);

  const turnOrderHtml = c.turnQueue.slice(0, 5).map((u, i) => `
    <span class="turn-chip ${u.side} ${i === 0 ? "active" : ""}">${u.name}</span>
  `).join("");

  const alliesHtml = c.allies.map(a => {
    const hpPct = Math.round((a.hp / Math.max(1, a.hpMax)) * 100);
    const qiPct = Math.round((a.qi / Math.max(1, a.qiMax)) * 100);
    const isAct = actor && actor.id === a.id && !c.ended;
    const compDef = BMYL.Story.COMPANIONS.find(x => x.id === a.id);
    return `
      <div class="unit-card ${isAct ? "active-actor" : ""} ${a.dead ? "dead" : ""} ${a.shield > 0 ? "shielded" : ""}">
        <div class="unit-portrait">${BMYL.Icons.avatar(a.id, compDef ? compDef.color : "#e6b355", a.isPlayer ? app.state.name : "")}</div>
        <div class="unit-info">
          <div class="unit-name-row">
            <strong>${a.name}</strong>
            <span class="tag-pill ${a.shield > 0 ? "gold" : "jade"}">${a.shield > 0 ? `盾 ${a.shield}` : a.elem}</span>
          </div>
          <div class="mini-bar hp"><span class="bar-label">血</span><div class="bar-track"><div class="bar-fill" style="width:${hpPct}%"></div></div><span class="bar-val">${a.hp}/${a.hpMax}</span></div>
          <div class="mini-bar qi"><span class="bar-label">灵</span><div class="bar-track"><div class="bar-fill" style="width:${qiPct}%"></div></div><span class="bar-val">${a.qi}/${a.qiMax}</span></div>
        </div>
      </div>`;
  }).join("");

  const enemiesHtml = c.enemies.map((e, idx) => {
    const hpPct = e.isSuppressor ? 100 : Math.round((e.hp / Math.max(1, e.hpMax)) * 100);
    const pips = Array.from({ length: e.breakMax }, (_, i) => `<span class="break-pip ${i < e.breakCur ? "filled" : ""}"></span>`).join("");
    return `
      <div class="unit-card enemy ${idx === c.selectedEnemyIdx ? "target-selected" : ""} ${e.hp <= 0 ? "dead" : ""} ${e.brokenTurns > 0 ? "broken" : ""}" data-enemy-idx="${idx}">
        ${e.hp > 0 && e.intent ? `<span class="intent-banner ${e.intent.type === "charge" ? "charge" : ""}">意图：${e.intent.label}</span>` : ""}
        <div class="unit-portrait">${BMYL.Icons.enemyArt(e.elem, e.isBoss)}</div>
        <div class="unit-info">
          <div class="unit-name-row">
            <strong>${e.name}</strong>
            <span class="tag-pill red">弱:${e.weak}</span>
          </div>
          <div class="mini-bar hp"><span class="bar-val">${e.isSuppressor ? "压制者" : `${e.hp}/${e.hpMax}`}</span><div class="bar-track"><div class="bar-fill" style="width:${hpPct}%"></div></div><span class="bar-label">血</span></div>
          <div class="break-pips" title="破绽槽">${pips}</div>
        </div>
      </div>`;
  }).join("");

  let dockHtml = "";
  if (c.ended) {
    dockHtml = `
      <div style="display:flex;align-items:center;justify-content:space-between;">
        <strong style="font-family:var(--font-title);font-size:16px;color:${c.result === "win" ? "var(--gold-bright)" : "var(--cinnabar-bright)"};">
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

    dockHtml = `
      <div class="combat-resource-row">
        <span>当前行动：<strong style="color:var(--gold-bright)">${actor.name}</strong></span>
        <div style="display:flex;gap:10px;">
          <span class="tag-pill ember">炉火 ${c.furnaceFire}/5</span>
          <span class="tag-pill gold">同心 ${c.heartSync}/100</span>
          <span class="tag-pill cyan">护罩余次 ${c.shieldUsesLeft}</span>
        </div>
      </div>
      <div class="combat-skills">
        ${skBtns}
        <button class="skill-btn furnace" data-cact="furnace_jie">
          <strong>炉解残韵</strong><small>炉火+2 · 录敌招</small>
        </button>
        <button class="skill-btn furnace" data-cact="furnace_shield" ${c.shieldUsesLeft <= 0 ? "disabled" : ""}>
          <strong>护印·炉天罩</strong><small>全队护盾 · 载+20</small>
        </button>
        <button class="skill-btn furnace" data-cact="fusion_fire" ${(Math.max((app.state.flames || []).length, (app.state.fusedFlames || []).length) < 2 || c.furnaceFire < 2) ? "disabled" : ""} style="border-color:rgba(240,141,77,0.75);">
          <strong>八卦融火印</strong><small>${Math.max((app.state.flames || []).length, (app.state.fusedFlames || []).length)}色融火 · 耗2火</small>
        </button>
        <button class="skill-btn coop" data-cact="domain_strike" ${(!app.state.spiritAttack || !app.state.spiritAttack.huafanDone) ? "disabled" : ""} style="border-color:rgba(123,227,190,0.68);">
          <strong>${app.state.spiritAttack && app.state.spiritAttack.huafanDone ? (app.state.spiritAttack.domain === "life" ? "生之意境" : app.state.spiritAttack.domain === "flame" ? "炉火焚念" : "惊神破妄") : "意境·未悟道"}</strong><small>精神攻击无视甲</small>
        </button>
        <button class="skill-btn coop" data-cact="extreme_spirit" ${(!app.state.spiritAttack || !app.state.spiritAttack.extremeUnlocked || c.extremeUsed) ? "disabled" : ""} style="border-color:rgba(196,132,255,0.65);">
          <strong>极境神识</strong><small>${app.state.level >= 41 ? "后期道域易反噬" : "无视护甲·保命1次"}</small>
        </button>
        <button class="skill-btn coop" data-cact="coop" ${c.heartSync < 100 ? "disabled" : ""}>
          <strong>合契 · 炉火丹心</strong><small>同心100全屏爆发</small>
        </button>
        <button class="skill-btn guard" data-cact="guard">
          <strong>守御调息</strong><small>减伤50% · 回12%灵</small>
        </button>
        <button class="jade-btn sm" id="btn-combat-flee" style="margin-left:auto;">撤退</button>
      </div>`;
  }

  host.innerHTML = `
    <div class="combat-shell">
      <div class="combat-topbar">
        <div style="display:flex;align-items:center;gap:10px;">
          <strong style="font-family:var(--font-title);color:var(--gold-bright);font-size:15px;">灵台视界</strong>
          <span class="tag-pill gold">第 ${c.round} 回合</span>
          ${sup ? `<span class="tag-pill red">撑过 ${sup.surviveTurns} 回合即胜</span>` : ""}
        </div>
        <div class="turn-order-strip">
          <small style="color:var(--text-dim);margin-right:4px;">行动轴</small>
          ${turnOrderHtml}
        </div>
      </div>
      <div class="combat-arena">
        <div class="combat-arena-floor"></div>
        <div class="combat-side allies">${alliesHtml}</div>
        <div class="combat-side enemies">${enemiesHtml}</div>
      </div>
      <div class="combat-dock">
        ${dockHtml}
        <div class="combat-mini-log">${c.log.slice(0, 3).map(l => `<div>◈ ${l}</div>`).join("")}</div>
      </div>
    </div>`;

  // 绑定点击目标
  host.querySelectorAll("[data-enemy-idx]").forEach(el => {
    el.addEventListener("click", () => {
      const idx = +el.dataset.enemyIdx;
      if (c.enemies[idx] && c.enemies[idx].hp > 0) {
        c.selectedEnemyIdx = idx;
        BMYL.RenderCombat(app);
      }
    });
  });

  // 绑定技能按钮
  host.querySelectorAll("[data-cact]").forEach(btn => {
    btn.addEventListener("click", () => {
      const fx = BMYL.Combat.playerAct(app.state, c, btn.dataset.cact, btn.dataset.skey);
      fx.forEach((ev, i) => {
        setTimeout(() => {
          BMYL.VFX.floatText(ev.text, ev.cls, ev.side === "enemy" ? 72 : 28, 36 + (i % 3) * 10);
          if (ev.cls === "crit" || ev.cls === "bad") BMYL.VFX.shake();
        }, i * 110);
      });
      BMYL.VFX.burst(window.innerWidth * 0.65, window.innerHeight * 0.42, "255,190,92", 14);
      app.renderAll();
    });
  });

  const flee = document.getElementById("btn-combat-flee");
  if (flee) flee.addEventListener("click", () => app.exitCombat(false));
  const exit = document.getElementById("btn-combat-exit");
  if (exit) exit.addEventListener("click", () => app.exitCombat(true));
};
