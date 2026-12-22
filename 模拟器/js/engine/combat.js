/* 灵台视界：回合制战斗引擎（明牌意图 / 破绽 / 五行相克 / 炉火 / 炉录 / 炉天罩 / 同心合契） */
window.BMYL = window.BMYL || {};

BMYL.Combat = (function () {
  function buildAllies(s) {
    const st = BMYL.Math.calcStats(s);
    const techList = (BMYL.Compendium && BMYL.Compendium.coreTechniques19) || [];
    const eqTech = techList.find(x => x.id === s.equippedTech);
    const pSkills = [
      { key: "strike", name: "砧锤击", desc: "普攻·回8%灵", mul: 1.05, qiCost: 0, elem: "金", type: "phys" },
      { key: "reverse", name: "炉爆·逆序", desc: "耗2炉火·破绽+", mul: 1.65, qiCost: 15, fireCost: 2, elem: "归元", type: "magic" },
      { key: "woodfire", name: "木火通明", desc: "木火联动·高伤", mul: 1.45, qiCost: 22, elem: "火", type: "magic" }
    ];
    if (eqTech) {
      pSkills.push({
        key: "tech_sig",
        name: eqTech.name.replace(/[《》]/g, "").slice(0, 7),
        desc: `主修绝技(${eqTech.elem || "归元"})`,
        mul: +(1.35 + (eqTech.rank || eqTech.tier || 1) * 0.14).toFixed(2),
        qiCost: 18,
        elem: eqTech.elem || "归元",
        type: "magic"
      });
    }
    const allies = [{
      id: "player", name: s.name, lv: s.level, isPlayer: true, elem: "归元",
      hpMax: st.hpMax, hp: Math.max(1, s.hp), qiMax: st.qiMax, qi: s.qi,
      atk: st.li, def: st.yu, mdef: st.lingfang, spd: st.su,
      shield: 0, guarding: false, dead: false,
      skills: pSkills
    }];

    // 同伴（最多 4 位同行者 = 5 人满编上阵！随主角境界 A(lv) 同步质变！）
    const activeIds = s.companions.slice(0, 4);
    const compScale = Math.max(10, st.A);
    activeIds.forEach(cid => {
      const def = BMYL.Story.COMPANIONS.find(c => c.id === cid);
      if (!def) return;
      allies.push({
        id: cid, name: def.name, lv: s.level, isPlayer: false, elem: def.elem,
        hpMax: Math.round(compScale * 11.0), hp: Math.round(compScale * 11.0),
        qiMax: Math.round(compScale * 10 + 20), qi: Math.round(compScale * 10 + 20),
        atk: Math.round(compScale * (cid === "su" ? 1.55 : cid === "bai" ? 1.48 : cid === "xie" ? 1.42 : 1.25)),
        def: Math.round(compScale * 0.65), mdef: Math.round(compScale * 0.62),
        spd: Math.round(compScale * (cid === "bai" ? 0.92 : 0.84)),
        shield: 0, guarding: false, dead: false,
        skills: getCompSkills(cid)
      });
    });
    return allies;
  }

  function getCompSkills(cid) {
    if (cid === "su") return [
      { key: "su_atk", name: "栖梧焰", desc: "灼烧挂火印", mul: 1.25, qiCost: 0, elem: "火", type: "magic" },
      { key: "su_aoe", name: "燎原丹火", desc: "群伤·破甲", mul: 1.05, qiCost: 25, elem: "火", type: "magic", aoe: true },
      { key: "su_heal", name: "丹火回春", desc: "全队回复25%血", qiCost: 28, type: "heal" }
    ];
    if (cid === "bai") return [
      { key: "bai_atk", name: "百机连弩", desc: "金系破甲", mul: 1.18, qiCost: 0, elem: "金", type: "phys" },
      { key: "bai_burst", name: "契纹·崩岩", desc: "高爆发单体", mul: 1.65, qiCost: 22, elem: "土", type: "phys" },
      { key: "bai_shield", name: "玄铁伞", desc: "全队小护盾", qiCost: 20, type: "shield" }
    ];
    if (cid === "sang") return [
      { key: "sang_atk", name: "青藤抽打", desc: "木系破土", mul: 1.0, qiCost: 0, elem: "木", type: "magic" },
      { key: "sang_heal", name: "赤檀·鹿鸣", desc: "全队回复30%血", qiCost: 24, type: "heal" },
      { key: "sang_clean", name: "灵雨净蚀", desc: "全队护盾+净化", qiCost: 22, type: "shield" }
    ];
    if (cid === "yunshu") return [
      { key: "ys_atk", name: "太阴琴弦", desc: "冰月精神穿刺", mul: 1.24, qiCost: 0, elem: "冰", type: "magic" },
      { key: "ys_aoe", name: "清辉镇魂", desc: "群伤·破心魔", mul: 1.08, qiCost: 24, elem: "冰", type: "magic", aoe: true },
      { key: "ys_guard", name: "广寒月幕", desc: "全队护盾+宁神", qiCost: 22, type: "shield" }
    ];
    return [
      { key: "xie_atk", name: "照胆斩", desc: "雷系破妄", mul: 1.18, qiCost: 0, elem: "雷", type: "magic" },
      { key: "xie_break", name: "观照·截招", desc: "破绽+2", mul: 1.3, qiCost: 24, elem: "雷", type: "magic", extraBreak: 1 },
      { key: "xie_guard", name: "器阵护壁", desc: "全队护盾", qiCost: 20, type: "shield" }
    ];
  }

  function start(s, enemies, meta = {}) {
    const list = Array.isArray(enemies) ? enemies : [enemies];
    const allies = buildAllies(s);
    const combat = {
      active: true,
      round: 1,
      furnaceFire: 2, // 0–5
      heartSync: 35,  // 同心 0–100
      shieldUsesLeft: s.furnace.seals.includes("hu") ? 2 : 1,
      extremeUsed: false,
      allies,
      enemies: list.map(e => Object.assign({}, e)),
      selectedEnemyIdx: 0,
      turnQueue: [],
      meta, // { isChapterBoss, hiddenFlame, source }
      log: [
        `灵台视界展开！【队伍】${allies.map(a => a.name).join(" / ")} 迎战 ${list.map(e => `${e.name}(Lv${e.lv})`).join("、")}。`,
        ...allies.filter(a => !a.isPlayer).slice(0, 2).map(a =>
          a.id === "su" ? "苏青梧扬袖引火：“小心破绽，丹火交给我！”"
          : a.id === "bai" ? "白阿离扣动百机匣：“看我的连弩破甲！”"
          : a.id === "sang" ? "桑禾举起赤檀枝：“我替大家守住生机。”"
          : a.id === "yunshu" ? "云舒轻抚琴弦：“太阴清辉，护诸位神魂不扰。”"
          : "谢观澜横出照胆：“观照已开，招式破绽尽在眼中。”"
        )
      ],
      ended: false,
      result: null
    };
    rebuildQueue(combat);
    pickEnemyIntents(combat);
    // 若敌方速度更快先手，立刻自动结算敌方首动，确保玩家进战绝不卡死在空操作栏！
    if (combat.turnQueue.length && combat.turnQueue[0].side === "enemy") {
      combat.log.unshift("敌势先发制人！");
      let safety = 12;
      while (safety-- > 0 && !combat.ended && combat.turnQueue.length && combat.turnQueue[0].side === "enemy") {
        const ei = combat.turnQueue.shift();
        const e = combat.enemies.find(x => x.id === ei.id);
        if (e && e.hp > 0 && e.brokenTurns <= 0) {
          const aliveAllies = combat.allies.filter(a => !a.dead);
          if (!aliveAllies.length) break;
          const t = aliveAllies[Math.floor(Math.random() * aliveAllies.length)];
          const res = BMYL.Math.calcDamage(e.atk, e.intent.mul || 1.0, t.def, { isGuarding: t.guarding });
          t.hp = Math.max(0, t.hp - res.dmg);
          if (t.hp <= 0) t.dead = true;
          combat.log.unshift(`${e.name} 抢先施放【${e.intent.label}】→ ${t.name} -${res.dmg}！`);
        }
        if (checkVictory(combat, s)) { finishSync(s, combat); break; }
        if (!combat.turnQueue.length) { combat.round += 1; rebuildQueue(combat); pickEnemyIntents(combat); }
      }
    }
    return combat;
  }

  function rebuildQueue(c) {
    const units = [
      ...c.allies.filter(a => !a.dead).map(a => ({ side: "ally", id: a.id, name: a.name, spd: a.spd })),
      ...c.enemies.filter(e => e.hp > 0).map(e => ({ side: "enemy", id: e.id, name: e.name, spd: e.spd }))
    ];
    units.sort((a, b) => b.spd - a.spd);
    c.turnQueue = units;
  }

  function pickEnemyIntents(c) {
    c.enemies.forEach(e => {
      if (e.hp <= 0) return;
      if (e.brokenTurns > 0) {
        e.intent = { label: "破绽眩晕", type: "stun" };
        return;
      }
      e.patternIdx = (e.patternIdx || 0) + 1;
      if (e.patternIdx % 3 === 0) {
        e.intent = { label: `蓄力·${e.chargeSkill}`, type: "charge", mul: e.chargeMul, aoe: !!e.isBoss };
      } else {
        e.intent = { label: e.normalSkill, type: "attack", mul: 1.0, aoe: false };
      }
    });
  }

  function getActiveUnit(c) {
    if (!c.turnQueue.length) rebuildQueue(c);
    return c.turnQueue[0];
  }

  function isElemWeak(skillElem, enemy) {
    if (!skillElem || !enemy) return false;
    if (skillElem === enemy.weak) return true;
    if (skillElem === "归元" && enemy.elem === "蚀") return true;
    if (skillElem === "净" && enemy.elem === "蚀") return true;
    return false;
  }

  function checkVictory(c, s) {
    const sup = c.enemies.find(e => e.isSuppressor);
    if (sup && c.round > sup.surviveTurns) {
      c.ended = true; c.result = "win";
      c.log.unshift("赤檀最后一声鹿鸣震退闻人镜！成功撑过三回合！");
      return true;
    }
    if (c.enemies.every(e => e.hp <= 0)) {
      c.ended = true; c.result = "win";
      return true;
    }
    if (c.allies.every(a => a.dead)) {
      c.ended = true; c.result = s.mode === "canon" ? "retry" : "lose";
      return true;
    }
    return false;
  }

  function playerAct(s, c, actionType, skillKey) {
    if (c.ended) return [];
    const actorInfo = getActiveUnit(c);
    if (!actorInfo || actorInfo.side !== "ally") return [];
    const actor = c.allies.find(a => a.id === actorInfo.id);
    if (!actor || actor.dead) { advanceTurn(s, c); return []; }
    actor.guarding = false;

    const fxEvents = [];
    const target = c.enemies[c.selectedEnemyIdx] && c.enemies[c.selectedEnemyIdx].hp > 0
      ? c.enemies[c.selectedEnemyIdx]
      : c.enemies.find(e => e.hp > 0);
    if (!target) { checkVictory(c, s); return fxEvents; }
    c.selectedEnemyIdx = c.enemies.indexOf(target);

    if (actionType === "guard") {
      actor.guarding = true;
      const qiRec = Math.round(actor.qiMax * 0.12);
      actor.qi = Math.min(actor.qiMax, actor.qi + qiRec);
      c.log.unshift(`${actor.name} 守御调息：下回合受伤减半，灵力+${qiRec}。`);
      fxEvents.push({ text: "守御", cls: "shield", side: "ally" });
      BMYL.Audio.shield();
    } else if (actionType === "furnace_jie") {
      // 炉解：+2 炉火，若敌方有 recordSkill 可炉录
      c.furnaceFire = Math.min(5, c.furnaceFire + 2);
      c.heartSync = Math.min(100, c.heartSync + 10);
      const dmg = target.isSuppressor ? 0 : Math.max(4, Math.round(actor.atk * 0.7));
      if (!target.isSuppressor) target.hp = Math.max(0, target.hp - dmg);
      target.breakCur = Math.min(target.breakMax, target.breakCur + 1);
      if (target.recordSkill && !s.furnace.recordedSkills.some(r => r.name === target.recordSkill.name)) {
        s.furnace.recordedSkills.push(target.recordSkill);
        c.log.unshift(`照影录印！已记录敌招【${target.recordSkill.name}】！`);
      }
      c.log.unshift(`${actor.name} 催动炉解：伤害 ${dmg}，炉火+2（当前 ${c.furnaceFire}/5），同心+10。`);
      fxEvents.push({ text: `炉解 -${dmg}`, cls: "crit", side: "enemy" });
      BMYL.Audio.hit(false);
    } else if (actionType === "furnace_shield") {
      if (c.shieldUsesLeft <= 0) return fxEvents;
      c.shieldUsesLeft -= 1;
      const st = BMYL.Math.calcStats(s);
      const fTier = BMYL.Constants.FURNACE_TIERS.find(t => t.key === s.furnace.tierKey) || BMYL.Constants.FURNACE_TIERS[0];
      const crackMul = s.furnace.wall < 50 ? 0.7 : 1.0;
      const coreMul = s.furnace.core === "guard" ? 1.25 : 1.0;
      const val = Math.round(st.zai * fTier.shieldMul * crackMul * coreMul);
      c.allies.forEach(a => { if (!a.dead) a.shield += val; });
      s.load = Math.round(s.load + 20);
      c.log.unshift(`护印·三足炉天展开！全队获护盾 ${val}（负荷+20）。`);
      fxEvents.push({ text: `炉天罩 +${val}`, cls: "shield", side: "ally" });
      BMYL.Audio.shield();
    } else if (actionType === "fusion_fire") {
      // 06 号圣经：多火融合爆发杀招「八卦融火印」（极吃神念，弱神魂会炸手反噬！）
      const fireCount = Math.max((s.flames || []).length, (s.fusedFlames || []).length);
      if (fireCount < 2 || c.furnaceFire < 2) return fxEvents;
      c.furnaceFire -= 2;
      const needSpirit = 24 + fireCount * 10;
      const backfire = (s.body.神魂 || 20) < needSpirit && Math.random() < 0.35;
      if (backfire) {
        const selfDmg = Math.max(8, Math.round(actor.hpMax * 0.16));
        actor.hp = Math.max(1, actor.hp - selfDmg);
        c.log.unshift(`神念控火不稳！【八卦融火印】炸开反噬自身 -${selfDmg}！`);
        fxEvents.push({ text: `融火反噬 -${selfDmg}`, cls: "bad", side: "ally" });
      } else {
        const mul = 1.6 + fireCount * 0.65;
        const dmg = Math.round((actor.atk + (s.body.神魂 || 20) * 1.2) * mul * ((s.spiritAttack && s.spiritAttack.domain === "flame") ? 1.25 : 1.0));
        c.enemies.forEach(e => {
          if (e.hp <= 0 || e.isSuppressor) return;
          e.hp = Math.max(0, e.hp - dmg);
          e.breakCur = Math.min(e.breakMax, e.breakCur + 2);
          fxEvents.push({ text: `${fireCount}色融火 -${dmg}!`, cls: "crit", side: "enemy" });
        });
        c.log.unshift(`【八卦融火印·${fireCount}色】轰然炸裂！全屏灼烧重创 ${dmg}！`);
      }
      BMYL.Audio.breakthrough();
    } else if (actionType === "domain_strike") {
      // 05 号圣经：化凡悟道意境 = 无视护甲精神攻击！
      if (!s.spiritAttack || !s.spiritAttack.huafanDone) return fxEvents;
      const dom = s.spiritAttack.domain;
      const dmg = Math.round((s.body.神魂 || 30) * (dom === "pierce" ? 3.2 : 2.3));
      if (!target.isSuppressor) target.hp = Math.max(0, target.hp - dmg);
      target.breakCur = Math.min(target.breakMax, target.breakCur + (dom === "pierce" ? 3 : 2));
      if (target.breakCur >= target.breakMax) { target.brokenTurns = 1; target.breakCur = 0; }
      if (dom === "life") {
        c.allies.forEach(a => { if (!a.dead) a.hp = Math.min(a.hpMax, a.hp + Math.round(a.hpMax * 0.14)); });
      }
      c.log.unshift(`【${dom === "life" ? "生之意境" : dom === "flame" ? "炉火焚念" : "惊神破妄"}】直击 ${target.name} 识海 ${dmg}！`);
      fxEvents.push({ text: `意境 -${dmg}`, cls: "crit", side: "enemy" });
      BMYL.Audio.hit(true);
    } else if (actionType === "extreme_spirit") {
      if (c.extremeUsed) return fxEvents;
      c.extremeUsed = true;
      // 05 号圣经：丹修前期保命底牌（Lv<=40 直刺识海无视护甲）；Lv41+ 被完整道域震裂反噬！
      const isLate = s.level >= 41 || (target.lv && target.lv >= 41);
      const baseSpirit = Math.max(25, (s.body.神魂 || 20) * 3.8);
      if (isLate) {
        const dmg = Math.round(baseSpirit * 0.45);
        const selfDmg = Math.max(8, Math.round(actor.hpMax * 0.14));
        if (!target.isSuppressor) target.hp = Math.max(0, target.hp - dmg);
        actor.hp = Math.max(1, actor.hp - selfDmg);
        s.status.heartDemon = Math.min(100, s.status.heartDemon + 12);
        c.log.unshift(`极境神识撞上高阶完整道域被震裂！仅造成 ${dmg}，反噬自身 ${selfDmg}（心魔+12），须尽快化凡悟道！`);
        fxEvents.push({ text: `道域震裂 -${dmg}`, cls: "bad", side: "enemy" });
        fxEvents.push({ text: `反噬 -${selfDmg}`, cls: "bad", side: "ally" });
      } else {
        const dmg = Math.round(baseSpirit * (target.isBoss ? 1.5 : 2.1));
        if (!target.isSuppressor) target.hp = Math.max(0, target.hp - dmg);
        target.breakCur = Math.min(target.breakMax, target.breakCur + 2);
        if (target.breakCur >= target.breakMax) { target.brokenTurns = 1; target.breakCur = 0; }
        s.status.heartDemon = Math.min(100, s.status.heartDemon + 8);
        c.log.unshift(`丹师一怒！极境神识无视护甲直刺 ${target.name} 识海，暴击 ${dmg}！（心魔+8，偏门戾气不可滥用）`);
        fxEvents.push({ text: `极境 -${dmg}!`, cls: "crit", side: "enemy" });
      }
      BMYL.Audio.breakthrough();
    } else if (actionType === "coop") {
      if (c.heartSync < 100) return fxEvents;
      c.heartSync = 0;
      const sumAtk = c.allies.filter(a => !a.dead).reduce((acc, a) => acc + a.atk, 0);
      c.enemies.forEach(e => {
        if (e.hp <= 0 || e.isSuppressor) return;
        const dmg = Math.round(sumAtk * 1.15);
        e.hp = Math.max(0, e.hp - dmg);
        e.breakCur = Math.min(e.breakMax, e.breakCur + 2);
        fxEvents.push({ text: `合契 -${dmg}!`, cls: "crit", side: "enemy" });
      });
      c.log.unshift(`同心满分！全队合契技「炉火丹心」轰然爆发！`);
      BMYL.Audio.breakthrough();
    } else if (actionType === "skill") {
      const sk = actor.skills.find(x => x.key === skillKey) || actor.skills[0];
      if ((sk.qiCost || 0) > actor.qi) return fxEvents;
      if ((sk.fireCost || 0) > c.furnaceFire) return fxEvents;
      actor.qi -= (sk.qiCost || 0);
      if (sk.fireCost) c.furnaceFire -= sk.fireCost;
      else if (sk.qiCost === 0) actor.qi = Math.min(actor.qiMax, actor.qi + Math.round(actor.qiMax * 0.08));

      if (sk.type === "heal") {
        const petB = BMYL.Math.getPetBonuses(s);
        const pct = (sk.key === "sang_heal" ? 0.30 : 0.25) * (1 + petB.healPct);
        c.allies.forEach(a => {
          if (!a.dead) {
            const h = Math.round(a.hpMax * pct);
            a.hp = Math.min(a.hpMax, a.hp + h);
          }
        });
        c.log.unshift(`${actor.name} 施展【${sk.name}】，全队恢复气血。`);
        fxEvents.push({ text: "回春+", cls: "heal", side: "ally" });
        BMYL.Audio.heal();
      } else if (sk.type === "shield") {
        const sv = Math.round(actor.atk * 1.6);
        c.allies.forEach(a => { if (!a.dead) a.shield += sv; });
        c.log.unshift(`${actor.name} 施展【${sk.name}】，全队获盾 ${sv}。`);
        fxEvents.push({ text: `盾 +${sv}`, cls: "shield", side: "ally" });
        BMYL.Audio.shield();
      } else {
        const targets = sk.aoe ? c.enemies.filter(e => e.hp > 0) : [target];
        targets.forEach(t => {
          const weak = isElemWeak(sk.elem, t);
          const elemMul = weak ? 1.3 : sk.elem === t.resist ? 0.75 : 1.0;
          const rGap = BMYL.Constants.getRealmGapMul(actor.lv || s.level, t.lv || 1);
          const res = BMYL.Math.calcDamage(
            actor.atk, sk.mul, sk.type === "magic" ? t.mdef : t.def,
            { elemMul, isWeak: weak, isBroken: t.brokenTurns > 0, realmAtkMul: rGap.atkMul, extraMul: (s.furnace.core === "war" && sk.elem === "归元") ? 1.18 : 1.0 }
          );
          if (!t.isSuppressor) t.hp = Math.max(0, t.hp - res.dmg);
          const brkAdd = res.addBreak + (sk.extraBreak || 0);
          t.breakCur = Math.min(t.breakMax, t.breakCur + brkAdd);
          if (t.breakCur >= t.breakMax && t.brokenTurns === 0) {
            t.brokenTurns = 2; t.breakCur = 0;
            c.heartSync = Math.min(100, c.heartSync + 15);
            c.log.unshift(`${t.name} 破绽已破！下回合眩晕且受伤+40%！`);
          }
          c.heartSync = Math.min(100, c.heartSync + (weak ? 12 : 6));
          const fmtD = BMYL.Constants.fmtNum(res.dmg);
          const gapTag = rGap.label ? `·${rGap.label}` : "";
          c.log.unshift(`${actor.name}【${sk.name}】→ ${t.name}：${res.tierLabel}${gapTag} ${fmtD}${weak ? "(克制)" : ""}`);
          fxEvents.push({ text: `${res.tierLabel === "击穿" ? "击穿 " : ""}-${fmtD}`, cls: res.tier === "pierce" || weak || rGap.gap >= 1 ? "crit" : "", side: "enemy" });
        });
        BMYL.Audio.hit(targets.some(t => isElemWeak(sk.elem, t)));
      }
    }

    advanceTurn(s, c, fxEvents);
    return fxEvents;
  }

  function advanceTurn(s, c, fxEvents = []) {
    if (checkVictory(c, s)) { finishSync(s, c); return; }
    c.turnQueue.shift();
    if (!c.turnQueue.length) {
      c.round += 1;
      if (checkVictory(c, s)) { finishSync(s, c); return; }
      rebuildQueue(c);
      pickEnemyIntents(c);
    }

    // 连续结算敌方回合直到轮到我方
    let safety = 12;
    while (safety-- > 0 && !c.ended && c.turnQueue.length && c.turnQueue[0].side === "enemy") {
      const ei = c.turnQueue.shift();
      const e = c.enemies.find(x => x.id === ei.id);
      if (e && e.hp > 0) {
        if (e.brokenTurns > 0) {
          e.brokenTurns -= 1;
          c.log.unshift(`${e.name} 处于破绽中，跳过本回合行动！`);
        } else {
          const aliveAllies = c.allies.filter(a => !a.dead);
          if (!aliveAllies.length) break;
          const targets = e.intent.aoe ? aliveAllies : [aliveAllies[Math.floor(Math.random() * aliveAllies.length)]];
          targets.forEach(a => {
            const eGap = BMYL.Constants.getRealmGapMul(a.lv || s.level, e.lv || 1);
            const res = BMYL.Math.calcDamage(e.atk, e.intent.mul || 1.0, a.def, { isGuarding: a.guarding, realmTakenMul: eGap.dmgTakenMul });
            let rem = res.dmg;
            if (a.shield > 0) {
              const absorbed = Math.min(a.shield, rem);
              a.shield -= absorbed;
              rem -= absorbed;
            }
            // 第5章闻人镜第2回合：护印自动保命
            if (e.isSuppressor && c.round === 2 && rem >= a.hp) {
              rem = Math.max(1, a.hp - 10);
              c.log.unshift(`百炼炉自行三足立地，炉盖化作护罩挡下致命序印！炉壁出现裂纹！`);
            }
            a.hp = Math.max(0, a.hp - rem);
            if (a.hp <= 0) { a.dead = true; c.log.unshift(`${a.name} 力竭倒地！`); }
            fxEvents.push({ text: `-${BMYL.Constants.fmtNum(res.dmg)}`, cls: "bad", side: "ally" });
          });
          c.log.unshift(`${e.name} 施放【${e.intent.label}】！`);
          BMYL.Audio.hit(true);
        }
      }
      if (checkVictory(c, s)) { finishSync(s, c); return; }
      if (!c.turnQueue.length) {
        c.round += 1;
        if (checkVictory(c, s)) { finishSync(s, c); return; }
        rebuildQueue(c);
        pickEnemyIntents(c);
      }
    }
  }

  function finishSync(s, c) {
    const p = c.allies.find(a => a.id === "player");
    if (p) {
      s.hp = Math.max(s.mode === "canon" ? 1 : 0, p.hp);
      s.qi = Math.max(0, p.qi);
    }
    if (c.result === "win") {
      let exp = 0, ess = 0, stones = 0;
      c.enemies.forEach(e => {
        exp += e.rewardExp || 40;
        ess += e.rewardEss || 8;
        stones += e.rewardStones || 4;
        if (e.dropFlame && !s.flames.includes(e.dropFlame)) {
          s.flames.push(e.dropFlame);
          const f = BMYL.Catalog.FLAMES.find(x => x.id === e.dropFlame);
          if (f) BMYL.State.addLog(s, `夺得隐藏源火【${f.name}】！`, "epic");
        }
      });
      BMYL.Turn.applyEffect(s, { exp, ess, stones });
      // 真实战利品掉落（灵草/灵材/兽核内丹）
      const lootPool = ["CAO-001", "CAO-002", "CAI-001", "CAO-075"];
      const dropId = lootPool[Math.floor(Math.random() * lootPool.length)];
      s.items[dropId] = (s.items[dropId] || 0) + 1;
      const coreDrop = s.level >= 51 ? "CORE-1000" : s.level >= 11 ? "CORE-100" : "CORE-10";
      if (c.enemies.some(e => e.isBoss) || Math.random() < 0.35) {
        s.items[coreDrop] = (s.items[coreDrop] || 0) + 1;
      }
      // 真实掉落：按境界品阶有几率从怪物/Boss 身上爆出未拥有的心法/术法或法宝！
      const isBoss = c.enemies.some(e => e.isBoss);
      const maxRank = BMYL.Constants.getMaxTierForLevel(s.level);
      if (isBoss || Math.random() < 0.25) {
        const unownedTr = ((BMYL.Compendium && BMYL.Compendium.coreTreasures12) || [])
          .filter(t => (t.rank || 1) <= maxRank && !(s.ownedTreasures || []).includes(t.id));
        if (unownedTr.length) {
          const drop = unownedTr[0];
          s.ownedTreasures = s.ownedTreasures || [];
          s.ownedTreasures.push(drop.id);
          BMYL.State.addLog(s, `战利品惊喜！夺得 ${drop.rankLabel || ""}·${drop.quality || ""}【${drop.name}】！`, "epic");
        }
      }
      if (isBoss || Math.random() < 0.22) {
        const unownedTech = ((BMYL.Compendium && BMYL.Compendium.coreTechniques19) || [])
          .filter(t => (t.rank || 1) <= maxRank && (t.rank || 1) < 10 && !(s.ownedTechs || []).includes(t.id));
        if (unownedTech.length) {
          const drop = unownedTech[0];
          s.ownedTechs = s.ownedTechs || [];
          s.ownedTechs.push(drop.id);
          BMYL.State.addLog(s, `拾获残卷！习得 ${drop.rankLabel || ""}·${drop.quality || ""}【${drop.name}】！`, "epic");
        }
      }
      if (c.meta && c.meta.isChapterBoss) {
        s.chapterBossCleared = true;
      }
      const curName = BMYL.Constants.getCurrencyName(s.level);
      BMYL.State.addLog(s, `灵台捷报！获修为+${BMYL.Constants.fmtNum(exp)}、道源+${BMYL.Constants.fmtNum(ess)}、${curName}+${BMYL.Constants.fmtNum(stones)}、战利品${(BMYL.Catalog.items[dropId] || {}).name || dropId}+1。`, "epic");
      BMYL.Audio.breakthrough();
    } else if (c.result === "retry") {
      s.hp = Math.round(BMYL.Math.calcStats(s).hpMax * 0.5);
      BMYL.State.addLog(s, "正典保底：同伴奋力将你救回休整，整备后可再次挑战！", "warn");
      BMYL.Audio.fail();
    }
  }

  return { start, playerAct, getActiveUnit };
})();
