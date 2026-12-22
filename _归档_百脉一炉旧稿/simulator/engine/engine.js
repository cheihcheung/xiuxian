/* 百脉一炉 · 模拟器引擎 v2（纯 JS，无依赖；Node 与浏览器通用）
 * 覆盖：修速/容量封顶/四时灵潮/界域环境/负荷三档/丹毒三层/虚不受补/越阶服丹/道试八关
 *       洞府归庐（设施/派岗/天衡账本/田力/浊气）/宗门（阶位/弟子/炉勋/大比/守山战）/灵符/灵食/围炉
 *       百炼炉战斗（普攻/术法/守御/服丹/灵符/炉天罩/炉解/炉录/炉爆/四灵/逃跑）/守城三波
 *       25 章 69 步主线 + 支线/事件 32 + 奇遇 12 + 抉择事件 10（道心三念/功德业力）/三结局 + 坐化 + 周目传承
 * 口径：v0.5–v0.9 定稿。数据：../data/*.json（浏览器由 build.js 注入 window.SIM_DATA）
 */
(function (global) {
  'use strict';
  // ================= 数据加载 =================
  let DATA = null, IDX = null;
  function loadData() {
    if (typeof window !== 'undefined' && window.SIM_DATA) return window.SIM_DATA;
    const fs = require('fs'), path = require('path');
    const dir = path.join(__dirname, '..', 'data');
    const names = ['realms', 'world', 'origins', 'items_herbs', 'items_pills', 'items_recipes', 'items_techniques', 'items_treasures', 'items_flames', 'items_pets', 'enemies', 'quests', 'events', 'endings', 'abode', 'fu', 'sect', 'foods', 'adventures', 'events_choice', 'furnace', 'items_forge', 'story'];
    const D = {};
    for (const n of names) D[n] = JSON.parse(fs.readFileSync(path.join(dir, n + '.json'), 'utf8'));
    D.compendium = { items: [] };
    return D;
  }
  function D() { if (!DATA) DATA = loadData(); return DATA; }
  function idx() {
    if (IDX) return IDX;
    const d = D();
    const I = {
      herbs: {}, pills: {}, recipes: {}, techs: {}, treasures: {}, flames: {}, pets: {}, spirits: {},
      enemies: {}, locations: {}, quests: {}, side: {}, events: {}, levels: {}, realms: {}, endings: {},
      rootGrades: {}, physiques: {}, origins: {}, fu: {}, mats: {}, foods: {}, adventures: {}, choiceEvents: {},
      eventsByTier: { small: [], opportunity: [], friction: [], risk: [] }, abode: d.abode, sect: d.sect,
      scenes: {}, storyByQuest: {}, introScenes: [], forge: {}, forgeList: d.items_forge.recipes
    };
    for (const f of d.items_forge.recipes) I.forge[f.id] = f;
    for (const s of d.story.scenes) {
      I.scenes[s.id] = s;
      const tr = s.trigger || {};
      if (tr.on === 'quest') (I.storyByQuest[tr.q] = I.storyByQuest[tr.q] || []).push(s.id);
      else if (tr.on === 'newGame') I.introScenes.push(s);
    }
    for (const h of d.items_herbs.herbs) I.herbs[h.id] = h;
    for (const m of d.fu.materials) { I.mats[m.id] = m; }
    for (const t of d.fu.talismans) I.fu[t.id] = t;
    for (const p of d.items_pills.pills) I.pills[p.id] = p;
    for (const r of d.items_recipes.recipes) I.recipes[r.id] = r;
    for (const t of d.items_techniques.techniques) I.techs[t.id] = t;
    for (const t of d.items_treasures.treasures) I.treasures[t.id] = t;
    for (const f of d.items_flames.flames) I.flames[f.id] = f;
    for (const p of d.items_pets.pets) I.pets[p.id] = p;
    for (const s of d.items_pets.spirits) I.spirits[s.id] = s;
    for (const f of d.foods.foods) I.foods[f.id] = f;
    for (const e of d.enemies.enemies) I.enemies[e.id] = e;
    for (const l of d.world.locations) I.locations[l.id] = l;
    d.quests.quests.forEach((q, i) => { I.quests[q.id] = q; q._index = i; });
    for (const s of d.quests.sideQuests) I.side[s.id] = s;
    for (const e of d.events.events) { I.events[e.id] = e; I.eventsByTier[e.tier].push(e); }
    for (const a of d.adventures.adventures) I.adventures[a.id] = a;
    for (const c of d.events_choice.events) I.choiceEvents[c.id] = c;
    for (const l of d.realms.levels) I.levels[l.lv] = l;
    for (const r of d.realms.realms) I.realms[r.id] = r;
    for (const e of d.endings.endings) I.endings[e.id] = e;
    for (const g of d.origins.rootGrades) I.rootGrades[g.id] = g;
    for (const p of d.origins.physiques) I.physiques[p.id] = p;
    for (const o of d.origins.origins) I.origins[o.id] = o;
    IDX = I; return I;
  }
  const QORDER = { 下: 0, 中: 1, 上: 2, 极: 3, 绝: 4, 神: 5 };
  const QCOEF = { 下: 1.0, 中: 1.2, 上: 1.5, 极: 2.0, 绝: 2.8, 神: 4.0 };
  const QTOXIN = { 下: 1.0, 中: 0.8, 上: 0.6, 极: 0.4, 绝: 0.2, 神: 0.2 };
  const QBREAK = { 下: 10, 中: 25, 上: 32, 极: 40, 绝: 45, 神: 50 };
  const TIER_LOAD = { 1: 8, 2: 16, 3: 32, 4: 64, 5: 96, 6: 128, 7: 160, 8: 200, 9: 240 };
  const TRIAL_LVS = [11, 21, 31, 41, 51, 61, 71, 81];
  const QUENCH_GAIN = { lianqi: 2, zhuji: 3, jindan: 4, yuanying: 6, huashen: 7, lianxu: 10, heti: 12, dacheng: 15, dujie: 18 };
  const REALM_ORDER = ['lianqi', 'zhuji', 'jindan', 'yuanying', 'huashen', 'lianxu', 'heti', 'dacheng', 'dujie'];
  const ABODE_LOCS = { 'loc-qingwuwu': 60, 'loc-danxiacheng': 100, 'loc-lingdu': 100, 'loc-jiujingwu': 160, 'loc-qingchenxiang': 200 };
  function r1(x) { return Math.round(x * 10) / 10; }
  function qf(q) { return (QCOEF[q] || 1.2) / 1.2; }

  // ================= 状态创建 =================
  function newGame(opts) {
    opts = opts || {};
    const d = D(), I = idx();
    const mode = opts.mode || 'story';
    let st;
    if (mode === 'story') {
      const c = d.origins.canon;
      st = baseState({ mode, name: c.name, origin: c.origin, rootGrade: c.root.gradeId, capacity: c.capacity, purity: c.root.purity, physique: c.physique, age: c.age, dao: Object.assign({}, c.dao), stones: c.stones });
      for (const it of c.items) addItem(st, it[0], it[1], '中');
    } else {
      const originId = opts.origin || 'zahuo', gradeId = opts.rootGrade || 'bo', cap = opts.capacity || '中', phyId = opts.physique || '';
      const o = I.origins[originId], g = I.rootGrades[gradeId];
      st = baseState({ mode, name: opts.name || '无名修士', origin: originId, rootGrade: gradeId, capacity: cap, purity: g.purity, physique: phyId, age: d.origins.sandboxAge || 14, dao: Object.assign({}, o.dao), stones: o.resources.stones });
      for (const it of o.resources.items) addItem(st, it[0], it[1], '中');
    }
    st.techniques.push('XG-02', 'SF-01'); st.equip.main = 'XG-02'; st.equip.art = 'SF-01';
    const phy = I.physiques[st.physique];
    if (phy && phy.effect) {
      for (const k of ['筋骨', '经脉', '丹田', '神魂']) if (phy.effect[k]) st.body[k] += phy.effect[k] * 10;
      if (phy.effect['寿元Pct']) st.lifespan = Math.round(st.lifespan * (1 + phy.effect['寿元Pct']));
      if (phy.effect['悟']) st.wuBonus = phy.effect['悟'];
    }
    const S = stats(st); st.hp = S.hpMax; st.mp = S.mpMax;
    log(st, `【开局】${st.name}（${mode === 'story' ? '正典·沈渡' : '沙盒'}），Lv1 ${I.levels[1].stage}，${I.rootGrades[st.rootGrade].name}·${st.capacity}容量，寿元 ${st.lifespan} 岁。`);
    for (const s of I.introScenes) if (!s.trigger.mode || s.trigger.mode === mode) queueScene(st, s.id);
    return st;
  }
  function baseState(o) {
    return {
      version: 2, mode: o.mode, name: o.name, origin: o.origin,
      rootGrade: o.rootGrade, capacity: o.capacity, purity: o.purity, physique: o.physique,
      lv: 1, exp: 0, age: o.age, lifespan: 100, lifeBonus: 0, lifeUses: 0,
      body: { 筋骨: 20, 经脉: 20, 丹田: 20, 神魂: 20 },
      dao: o.dao, karma: { gongde: 0, ye: 0 },
      hp: 120, mp: 120, load: 0, toxin: 0, injury: 0,
      stones: o.stones, inv: {}, flags: {},
      companions: [], pets: [], petLv: {}, petGrowth: {}, flames: [], spirits: [], treasures: [], techniques: [],
      equip: { main: null, body: null, art: null, treasure: null },
      furnace: { tier: 0, durability: 100, maxDurability: 100, sy: 0 },
      garden: { plots: [null, null] },
      sceneQueue: [], seenScenes: {},
      abode: { lv: { juling: 1, lingtian: 1, danfang: 1, fushi: 0, cuiti: 0, yuling: 0, chufang: 0 }, health: 100, turbidity: 0, fieldPower: 0, crops: ['CAO-001', 'CAO-003'], lastLedger: null },
      sect: { founded: false, tier: 0, disciples: 0, gongxun: 0, reserve: 0, reputation: 0, tournaments: 0, defends: 0 },
      buff: { atkNext: 0, cultTurns: 0, cultPct: 0 },
      questIndex: 0, sideDone: {}, kills: {}, bossKilled: {}, advDone: {}, choiceCounter: 0, pendingChoice: null,
      loc: 'loc-qingwuwu', totalXun: 0, actions: 0, ap: 2, apMax: 2,
      ended: false, ending: null, endingReady: false, ngPlus: 0,
      log: [], stats: { pillsMade: 0, fights: 0, wins: 0, breaks: 0, fails: 0, crafts: 0, fuMade: 0, foods: 0, abodeRuns: 0, adv: 0, sieges: 0, totalExp: 0, lujie: 0, forges: 0 }
    };
  }
  function log(st, text) { if (!st.log) st.log = []; st.log.push({ xun: st.totalXun || 0, text }); if (st.log.length > 900) st.log.splice(0, st.log.length - 900); }

  // ================= 基础查询 =================
  function lvl(st) { return idx().levels[st.lv]; }
  function A(st) { return lvl(st).A; }
  function location(stOrId) { const I = idx(); return I.locations[typeof stOrId === 'string' ? stOrId : stOrId.loc]; }
  function currentQuest(st) { const qs = D().quests.quests; return qs[st.questIndex] || null; }
  function currentChapter(st) { const q = currentQuest(st); return q ? q.ch : 25; }
  function nameOf(id) {
    const I = idx();
    return (I.herbs[id] && I.herbs[id].name) || (I.pills[id] && I.pills[id].name) || (I.techs[id] && I.techs[id].name) ||
      (I.treasures[id] && I.treasures[id].name) || (I.flames[id] && I.flames[id].name) || (I.pets[id] && I.pets[id].name) ||
      (I.spirits[id] && I.spirits[id].name) || (I.fu[id] && I.fu[id].name) || (I.mats[id] && I.mats[id].name) ||
      (I.foods[id] && I.foods[id].name) || (I.enemies[id] && I.enemies[id].name) || id;
  }
  function hasTech(st, id) { return st.techniques.indexOf(id) >= 0; }
  function hasSpirit(st, id) { return st.spirits.indexOf(id) >= 0; }
  function addItem(st, id, qty, quality) {
    qty = qty == null ? 1 : qty; quality = quality || '中';
    const key = id + '@' + quality;
    st.inv[key] = (st.inv[key] || 0) + qty;
    if (st.inv[key] <= 0) delete st.inv[key];
  }
  function countId(st, id) { let n = 0; for (const k in st.inv) if (k.split('@')[0] === id) n += st.inv[k]; return n; }
  function listId(st, id) { const out = []; for (const k in st.inv) { const p = k.split('@'); if (p[0] === id && st.inv[k] > 0) out.push({ quality: p[1], qty: st.inv[k] }); } return out.sort((a, b) => QORDER[a.quality] - QORDER[b.quality]); }
  function consumeId(st, id, qty, prefer) {
    qty = qty == null ? 1 : qty; prefer = prefer || 'low';
    const list = listId(st, id); if (prefer === 'high') list.reverse();
    let left = qty;
    for (const it of list) { if (left <= 0) break; const take = Math.min(left, it.qty); addItem(st, id, -take, it.quality); left -= take; }
    return left === 0;
  }
  function realmIdx(st) { return REALM_ORDER.indexOf(lvl(st).realm) + 1; }
  function rewardText(r) {
    if (!r) return '';
    const p = [];
    if (r.stones) p.push('灵石+' + r.stones);
    if (r.sy) p.push('源质+' + r.sy);
    if (r.items) for (const it of r.items) p.push(nameOf(it[0]) + '×' + it[1] + (it[2] ? '(' + it[2] + '品)' : ''));
    if (r.companions) p.push('同伴：' + r.companions.join('、'));
    if (r.pets) p.push('灵宠：' + r.pets.map(nameOf).join('、'));
    if (r.flames) p.push('奇焰：' + r.flames.map(nameOf).join('、'));
    if (r.spirits) p.push('镇域灵：' + r.spirits.map(nameOf).join('、'));
    if (r.techniques) p.push('功法/术法：' + r.techniques.map(nameOf).join('、'));
    if (r.treasure) p.push('灵宝：' + nameOf(r.treasure));
    if (r.furnaceTier != null) p.push('炉阶→' + ['凡炉', '灵炉', '玄炉', '天炉·归元'][r.furnaceTier]);
    return p.join('，');
  }

  // ================= 历法 / 节气 / 灵潮 / 界域环境 =================
  function seasonIdx(st) { return Math.floor((st.totalXun % 12) / 3); }
  function seasonName(st) { return idx().abode.thomas.seasonNames[seasonIdx(st)]; }
  function yearOf(st) { return Math.floor(st.totalXun / 12) + 1; }
  function tideIdx(st) { return (yearOf(st) - 1) % idx().abode.tide.cycle; }
  function tideName(st) { return idx().abode.tide.names[tideIdx(st)]; }
  function envOf(st) {
    const loc = location(st); const plane = loc.plane; let m = 1.0; const notes = [];
    if (plane === 'shenjie' && st.lv < 61) { m *= 0.8; notes.push('界压：未合体（Lv61）修速×0.8，每 10 天负荷+10%'); }
    if (plane === 'xianjie' && st.rootGrade === 'bo' && st.lv < 81) { m *= 0.7; notes.push('纯度天劫：驳脉修速×0.7（渡劫道试前）'); }
    if (plane === 'guixu') { m *= 0.5; notes.push('归墟：无地脉，修速×0.5，灵石掉落+50%'); }
    if (plane === 'lingjie') notes.push('灵界：灵机浓度 2.0+，公式值撞容量上限');
    return { cultMult: m, notes };
  }

  // ================= 派生面板 =================
  function bonuses(st) {
    const I = idx();
    const o = { atkPct: 0, defPct: 0, hpPct: 0, mpPct: 0, artPct: 0, healPct: 0, breakBonus: 0, gatherBonus: 0, farmBonus: 0, stonesDropPct: 0, warmBonus: 0 };
    const addEff = e => { if (!e) return; for (const k in e) if (typeof o[k] === 'number' && typeof e[k] === 'number') o[k] += e[k]; };
    for (const f of st.flames) addEff(I.flames[f] && I.flames[f].effect);
    for (const p of st.pets) {
      const eff = I.pets[p] && I.pets[p].effect; if (!eff) continue;
      const mult = 1 + 0.25 * (st.petLv[p] || 0);
      for (const k in eff) if (typeof o[k] === 'number' && typeof eff[k] === 'number') o[k] += eff[k] * mult;
    }
    for (const s of st.spirits) addEff(I.spirits[s] && I.spirits[s].passive);
    if (st.equip.treasure && I.treasures[st.equip.treasure]) addEff(I.treasures[st.equip.treasure].effect);
    o.atkPct += 0.25 * Math.min(4, st.companions.length);
    return o;
  }
  function sixOf(st) {
    const b = st.body;
    return { li: 0.30 * b.筋骨 + 0.20 * b.丹田, yu: 0.30 * b.筋骨, zai: 0.30 * b.丹田 + 0.20 * b.经脉, su: 0.20 * b.筋骨 + 0.20 * b.神魂, shi: 0.30 * b.神魂, lingDef: 0.20 * b.丹田 + 0.10 * b.神魂 };
  }
  function wuValue(st) { return Math.round(25 + 50 * (st.purity || 0) + 0.2 * st.body.神魂 + (st.wuBonus || 0)); }
  function stats(st) {
    const s = sixOf(st), bn = bonuses(st);
    return {
      li: s.li, yu: s.yu, zai: s.zai, su: s.su, shi: s.shi, lingDef: s.lingDef,
      atk: s.li * (1 + bn.atkPct), def: s.yu * (1 + bn.defPct), lingDefN: s.lingDef * (1 + bn.defPct),
      hpMax: Math.round(6 * st.body.筋骨 * (1 + bn.hpPct)), mpMax: Math.round((10 * s.zai + 20) * (1 + bn.mpPct)),
      safeLoad: Math.round(10 * s.zai), artPct: bn.artPct, healPct: bn.healPct, breakBonus: bn.breakBonus, bn
    };
  }
  function ageBand(st) {
    const r = st.age / st.lifespan;
    if (st.age < 16 || r < 0.10) return { id: 'shaonian', name: '少年', cult: 1.0 };
    if (r < 0.40) return { id: 'qingzhuang', name: '青壮', cult: 1.0 };
    if (r < 0.65) return { id: 'shengnian', name: '盛年', cult: 1.0 };
    if (r < 0.85) return { id: 'munian', name: '暮年', cult: 0.8 };
    if (r < 1.0) return { id: 'shuainian', name: '衰年', cult: 0.5 };
    return { id: 'daxian', name: '大限', cult: 0 };
  }
  function isNextTrial(st) { return TRIAL_LVS.indexOf(st.lv + 1) >= 0 && st.lv < 90; }
  function rootEffOf(st) { const g = idx().rootGrades[st.rootGrade]; const unified = !!st.flags.unified || (hasTech(st, 'XG-73') && st.equip.main === 'XG-73'); return g.eff * (unified ? 1 : g.counter); }
  function realmOfLv(lv) { return idx().realms[idx().levels[lv].realm]; }
  function cultivationRate(st, extraRes) {
    const d = D(), I = idx();
    const li = lvl(st), a = li.A;
    if (st.exp >= li.expNext) return 0;
    const loc = location(st);
    let density = loc.density;
    if (loc.features.indexOf('farm') >= 0) density += 0.15;
    if (loc.features.indexOf('sect') >= 0) density += 0.20;
    // 浊气过高：洞府环境略降
    if (st.abode && st.abode.turbidity >= 20 && loc.features.indexOf('farm') >= 0) density -= 0.10;
    const rootEff = rootEffOf(st);
    const tech = st.equip.main ? I.techs[st.equip.main] : null;
    const coef = tech ? (tech.coef || 0.8) : 0.8;
    const s = sixOf(st);
    const control = 0.85 + (s.shi / (4 * a));
    const mood = 1.0;
    let res = 1.0 + (extraRes || 0) + ((st.buff && st.buff.cultTurns > 0) ? (st.buff.cultPct || 0) : 0);
    res = Math.min(1.6, res);
    const ageC = ageBand(st).cult;
    const th = d.abode.thomas, tide = d.abode.tide;
    const seasonC = th.seasonCult[seasonIdx(st)], tideC = tide.cult[tideIdx(st)];
    const env = envOf(st).cultMult;
    let bottle = 1.0;
    const m10 = st.lv % 10; if ((m10 === 0 || m10 === 9) && st.exp > 0.8 * li.expNext) bottle = 0.7;
    if (st.injury > 0) bottle *= 0.6;
    let rate = 60 * density * rootEff * coef * control * mood * res * ageC * seasonC * tideC * env * bottle;
    const cap = 60 * d.realms.capacity[st.capacity];
    return Math.min(rate, cap);
  }

  // ================= 经验 / 升级 / 突破 =================
  function gainExp(st, amount) {
    if (!amount || st.ended || st.lv >= 90) return 0;
    amount = Math.round(amount); if (amount < 0) amount = 0;
    st.stats.totalExp = (st.stats.totalExp || 0) + amount;
    st.exp += amount;
    let guard = 0;
    while (guard++ < 100) {
      const li = lvl(st);
      if (st.exp < li.expNext) break;
      if (isNextTrial(st)) { st.exp = li.expNext; break; }
      st.exp -= li.expNext; levelUp(st);
    }
    return amount;
  }
  function levelUp(st) {
    const old = lvl(st); const newLv = st.lv + 1;
    if (newLv > 90) { st.lv = 90; st.exp = 0; return; }
    st.lv = newLv; const nl = lvl(st);
    const db = 2 * (nl.A - old.A); const cap = 2 * nl.A * 1.25;
    for (const k of ['筋骨', '经脉', '丹田', '神魂']) st.body[k] = Math.min(cap, st.body[k] + db);
    const S = stats(st); st.hp = S.hpMax; st.mp = S.mpMax;
    log(st, `升级！Lv${st.lv} ${nl.stage}（A=${nl.A}，体魄+${db}）`);
  }
  function trialInfo(st) {
    const li = lvl(st);
    if (!isNextTrial(st)) return null;
    return { trial: realmOfLv(st.lv).trial, realm: realmOfLv(st.lv), ready: st.exp >= li.expNext };
  }
  function breakthrough(st) {
    const info = trialInfo(st);
    if (!info) return { ok: false, msg: '当前不是道试节点（需先把本级修为修满）。' };
    const li = lvl(st);
    if (st.exp < li.expNext) return { ok: false, msg: '修为未满（' + st.exp + '/' + li.expNext + '）。' };
    const tr = info.trial;
    let itemQ = null, itemCount = 0;
    if (tr.requireItem) { const lst = listId(st, tr.requireItem); itemCount = lst.reduce((a, b) => a + b.qty, 0); if (lst.length) itemQ = lst[lst.length - 1].quality; }
    // 道心失衡惩罚：单极过高（执念）→ 通过率 −5
    const dv = [st.dao.护 || 0, st.dao.问 || 0, st.dao.容 || 0];
    const imbalanced = (Math.max.apply(null, dv) - Math.min.apply(null, dv)) >= 8;
    let bonus = (itemQ ? QBREAK[itemQ] : 0) + (stats(st).breakBonus || 0) + (imbalanced ? -5 : 0);
    let passRate = Math.max(5, Math.min(99, tr.basePass + bonus));
    let pass;
    if (st.mode === 'story' && itemCount > 0) pass = true;
    else { const roll = ((st.lv * 37 + st.exp + st.totalXun * 13) % 100) + 1; pass = roll <= passRate; }
    if (itemQ) consumeId(st, tr.requireItem, 1, 'high');
    const oldLv = st.lv;
    if (!pass) {
      st.stats.fails++; st.exp = Math.round(li.expNext * 0.8); st.injury = Math.max(st.injury, 1);
      const m = `道试「${tr.name}」失败（通过率 ${passRate}%）。修为回落至 ${st.exp}，轻伤 10 天。`;
      log(st, m); spendAP(st, 2); return { ok: false, pass: false, passRate, msg: m };
    }
    st.stats.breaks++; st.lv = tr.atLv; st.exp = 0;
    const nr = realmOfLv(st.lv);
    st.lifespan = Math.round(nr.lifespan * (1 + (st.lifeBonus || 0)));
    const nl = lvl(st), db = 2 * (nl.A - lvlOf(oldLv).A), cap = 2 * nl.A * 1.25;
    for (const k of ['筋骨', '经脉', '丹田', '神魂']) st.body[k] = Math.min(cap, st.body[k] + db);
    const S = stats(st); st.hp = S.hpMax; st.mp = S.mpMax;
    const m = `【突破】道试「${tr.name}」通过（通过率 ${passRate}%）！Lv${st.lv} ${nl.stage}，寿元 → ${st.lifespan} 岁。`;
    log(st, m); spendAP(st, 2); return { ok: true, pass: true, passRate, msg: m };
  }
  function lvlOf(lv) { return idx().levels[lv]; }

  // ================= 时间推进 / 事件 / 奇遇 / 抉择 =================
  function advanceXun(st, n) {
    n = n || 1;
    for (let i = 0; i < n; i++) {
      if (st.ended) break;
      st.totalXun++; st.age = r1(st.age + 1 / 12);
      if (st.injury > 0) st.injury = Math.max(0, st.injury - 1);
      // buff 计时
      if (st.buff && st.buff.cultTurns > 0) { st.buff.cultTurns--; if (st.buff.cultTurns === 0) st.buff.cultPct = 0; }
      // 界压：未合体在神界每旬 +10% 负荷，满线则小伤
      const loc = location(st);
      if (loc.plane === 'shenjie' && st.lv < 61) {
        const S = stats(st); st.load += Math.round(S.safeLoad * 0.10);
        if (st.load >= S.safeLoad) { st.injury = Math.max(st.injury, 1); st.load = Math.round(S.safeLoad * 0.5); log(st, '〔界压〕神界灵压压得炉壁发沉：负荷过线，轻伤 10 天。'); }
      }
      // 旬末事件（确定性分档）
      if (!st.pendingChoice) {
        const roll = ((st.totalXun * 37 + st.lv * 11 + (st.actions || 0)) % 100) + 1;
        let tier = null;
        if (roll <= 35) tier = null; else if (roll <= 65) tier = 'small'; else if (roll <= 82) tier = 'opportunity'; else if (roll <= 93) tier = 'friction'; else tier = 'risk';
        if (tier) { const pool = idx().eventsByTier[tier]; applyEvent(st, pool[(st.totalXun + st.actions) % pool.length]); }
        // 抉择事件（带选项；道心三念/功德业力）
        if (!st.pendingChoice) {
          const cvRoll = (st.totalXun * 29 + st.lv * 13 + st.choiceCounter * 7) % 100;
          if (cvRoll < 24) {
            const pool = D().events_choice.events;
            const ev = pool[(st.totalXun + st.choiceCounter) % pool.length];
            st.pendingChoice = { id: ev.id, title: ev.title, text: ev.text, options: ev.options.map(o => ({ text: o.text })) };
            log(st, `【抉择】${ev.title}：${ev.text}`);
          }
        }
        // 奇遇（前置/冷却/不重复；确定性）
        if (!st.pendingChoice) checkAdventure(st);
      }
      tickGarden(st);
      if (st.age >= st.lifespan) endZuohua(st);
    }
  }
  function applyEffect(st, eff, srcLabel) {
    if (!eff) return;
    if (eff.stones) st.stones = Math.max(0, st.stones + eff.stones);
    if (eff.items) for (const it of eff.items) addItem(st, it[0], it[1], it[2] || '中');
    if (eff.treasure && st.treasures.indexOf(eff.treasure) < 0) st.treasures.push(eff.treasure);
    if (eff.toxin) st.toxin = Math.min(3, r1(st.toxin + eff.toxin));
    if (eff.dao) for (const k in eff.dao) st.dao[k] = (st.dao[k] || 0) + eff.dao[k];
    if (eff.karma) for (const k in eff.karma) st.karma[k] = (st.karma[k] || 0) + eff.karma[k];
    if (eff.expPct) { const li = lvl(st); if (li.expNext) gainExp(st, Math.max(1, Math.round(li.expNext * eff.expPct / 100))); }
    if (eff.loadPct) st.load += Math.round(stats(st).safeLoad * eff.loadPct / 100);
  }
  function applyEvent(st, ev) {
    applyEffect(st, ev.effect);
    const tn = ev.tier === 'small' ? '小事件' : ev.tier === 'opportunity' ? '机会' : ev.tier === 'friction' ? '摩擦' : '风险';
    log(st, `〔${tn}〕${ev.title}：${ev.text}`);
    checkQuests(st);
  }
  function checkAdventure(st) {
    if (st.ended) return;
    const roll = (st.totalXun * 53 + st.lv * 17) % 100;
    if (roll >= 9) return;
    const I = idx(); const list = D().adventures.adventures;
    for (const a of list) {
      if (st.advDone[a.id]) continue;
      if (st.lv < (a.minLv || 1) || st.lv > (a.maxLv || 90)) continue;
      // 冷却：同一奇遇 12 旬内不再触发（不重复已由 advDone 保证）
      st.advDone[a.id] = st.totalXun;
      applyEffect(st, a.effect);
      st.stats.adv = (st.stats.adv || 0) + 1;
      log(st, `〔奇遇〕${a.name}：${a.text}${effectText(a.effect)}`);
      checkQuests(st);
      return;
    }
  }
  function effectText(eff) {
    if (!eff) return '';
    const p = [];
    if (eff.stones) p.push('灵石' + (eff.stones > 0 ? '+' : '') + eff.stones);
    if (eff.expPct) p.push('修为+' + eff.expPct + '%');
    if (eff.items) for (const it of eff.items) p.push(nameOf(it[0]) + '×' + it[1]);
    if (eff.treasure) p.push(nameOf(eff.treasure));
    if (eff.dao) for (const k in eff.dao) p.push('道心·' + k + '+' + eff.dao[k]);
    if (eff.karma) for (const k in eff.karma) p.push((k === 'gongde' ? '功德' : '业力') + '+' + eff.karma[k]);
    return p.length ? '（' + p.join('，') + '）' : '';
  }
  function resolveChoice(st, idxOpt) {
    if (!st.pendingChoice) return { ok: false, msg: '当前没有待抉择的事件。' };
    const ev = idx().choiceEvents[st.pendingChoice.id];
    const opt = ev.options[idxOpt];
    if (!opt) return { ok: false, msg: '无效选项。' };
    st.pendingChoice = null; st.choiceCounter++;
    applyEffect(st, opt.effect);
    const m = `【抉择】${ev.title} → 「${opt.text}」${effectText(opt.effect)}`;
    log(st, m); checkQuests(st);
    return { ok: true, msg: m };
  }
  function endZuohua(st) {
    if (st.ended) return;
    st.ended = true; st.ending = 'zuohua';
    log(st, `【坐化】寿元走到尽头（${st.age} / ${st.lifespan} 岁）。${D().endings.zuohua.text}`);
  }
  // ---- 系统逐步解锁（v0.5 系统解锁时间线） ----
  const UNLOCKS = {
    furnace: { name: '百炼炉', hint: '第 1 章「丹炉殿的破炉」：周衍打伤你后把三足破炉踢给你，炉灵灰团觉醒、人炉合一后解锁' },
    lujie: { name: '炉解', hint: '拿到小破炉后解锁：把多余灵草/丹药/废符拆成源质与回元灰' },
    plant: { name: '墙角药圃 · 炉灰催生', hint: '拿到小破炉后解锁：留种播种 → 撒回元灰催生（每次早熟 20 天、+1 产量）' },
    forge: { name: '炉铸 · 炼器', hint: '第 3 章「清序使上山」灰团打开炉中庐二层·器坊后解锁：源质 + 灵草 + 灵石 → 灵宝' },
    cult: { name: '修炼（吐纳）', hint: '完成第 1 章「验脉之辱」（雨夜青芜宗收留、桑禾教你《吐纳十二式》）后解锁' },
    explore: { name: '历练 / 战斗', hint: '完成第 1 章「丹炉殿的破炉」后解锁' },
    market: { name: '坊市（青芜坞互市）', hint: '完成第 1 章「丹炉殿的破炉」后开放' },
    alchemy: { name: '炼丹（炉中庐·丹房）', hint: '第 3 章「清序使上山」灰团打开炉中庐二层、丹印彻底苏醒后解锁' },
    fu: { name: '制符（灵符）', hint: '第 3 章 祝翁教你引火符后解锁' },
    tech: { name: '功法切换', hint: '第 3 章 习得第二门功法后解锁' },
    quench: { name: '淬体（炼体）', hint: '第 4 章 悟出《百炼锻骨篇》后解锁' },
    abode: { name: '洞府归庐', hint: '第 6 章 获得「歇云小院」后解锁' },
    farm: { name: '灵田', hint: '第 6 章 获得洞府灵田后解锁' }
  };
  function isUnlocked(st, key) { return !!st.flags['u_' + key]; }
  function unlockHint(st, key) { const u = UNLOCKS[key]; return u ? ('🔒 ' + u.name + '未解锁：' + u.hint) : ''; }
  function blocked(st) { if (st.ended) return '此生已终。'; if (st.pendingChoice) return '有待抉择的事件：请先在行动页做出选择。'; return null; }
  function apOf(st) { if (st.ap == null) st.ap = (st.apMax || 2); return st.ap; }
  // 精力：每 10 天 2 点；普通行动 1 点；耗尽自动过 10 天（结算事件/奇遇/年龄）；也可手动「直接过这 10 天」
  function spendAP(st, n) {
    n = n || 1; st.actions = (st.actions || 0) + 1;
    st.ap = Math.max(0, apOf(st) - n);
    if (st.ap <= 0) { advanceXun(st, 1); st.ap = (st.apMax || 2); }
    return st.ap;
  }
  function endXun(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    st.actions = (st.actions || 0) + 1;
    advanceXun(st, 1);
    st.ap = (st.apMax || 2);
    checkQuests(st);
    return { ok: true, msg: '直接过完这 10 天。' };
  }

  // 快进：连续过 n 个 10 天（只推进时间；遇到抉择/终局自动停）
  function skipXun(st, n) {
    n = n || 1; let done = 0, stop = '';
    for (let i = 0; i < n; i++) {
      if (st.ended) { stop = '此生已终'; break; }
      if (st.pendingChoice) { stop = '有待抉择的事件'; break; }
      const r = endXun(st); if (!r.ok) { stop = r.msg; break; }
      done++;
    }
    const days = done * 10, yy = Math.floor(days / 120), rr = days % 120;
    const msg = '快进 ' + (yy > 0 ? (yy + ' 年 ' + rr + ' 天') : (days + ' 天')) + (done < n && stop ? '，停在：' + stop : '') + '。';
    return { ok: done > 0, done, days: done * 10, msg };
  }
  // ================= 玩家动作：修炼 / 淬体 / 采药 / 灵田 / 炼丹 / 温炉 / 休整 / 服丹 =================
  function actCultivate(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!isUnlocked(st, 'cult')) return { ok: false, msg: unlockHint(st, 'cult') };
    const li = lvl(st);
    if (st.exp >= li.expNext) {
      const info = trialInfo(st);
      if (info && info.ready) return { ok: false, msg: '修为已满，请进行道试突破。' };
    }
    let extraRes = 0, usedPill = null;
    if (countId(st, 'DAN-004') > 0) {
      const lst = listId(st, 'DAN-004'); const q = lst[lst.length - 1].quality;
      consumeId(st, 'DAN-004', 1, 'high'); usedPill = 'DAN-004'; extraRes += 0.20 * qf(q);
      st.toxin = Math.min(3, r1(st.toxin + QTOXIN[q])); st.load += TIER_LOAD[1];
    }
    const rate = cultivationRate(st, extraRes);
    const gain = Math.max(1, Math.round(rate));
    const before = st.lv;
    gainExp(st, gain);
    st.load = Math.max(0, st.load - Math.round(stats(st).safeLoad * 0.15));
    spendAP(st, 1);
    let msg = `吐纳 10 天，修为 +${gain}（约 ${Math.round(rate)}/10 天${usedPill ? '，服聚气丹' : ''}；${seasonName(st)}·${tideName(st)}）。`;
    if (st.lv > before) msg += ` 升至 Lv${st.lv} ${lvl(st).stage}！`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg, gain };
  }
  function actQuench(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!isUnlocked(st, 'quench')) return { ok: false, msg: unlockHint(st, 'quench') };
    if (st.injury > 0) return { ok: false, msg: '有伤在身，先疗伤。' };
    if (st.load > stats(st).safeLoad) return { ok: false, msg: '负荷过高，先调息回落负荷再淬体。' };
    if (st.stones < 5) return { ok: false, msg: '灵石不足（淬体需 5 灵石当量）。' };
    st.stones -= 5;
    const realm = lvl(st).realm;
    const bodyTech = st.equip.body ? idx().techs[st.equip.body] : null;
    let gain = QUENCH_GAIN[realm] || 2;
    if (bodyTech && bodyTech.quenchBonus) gain *= (1 + bodyTech.quenchBonus);
    gain *= idx().abode.thomas.seasonQuench[seasonIdx(st)];
    const capV = 2 * lvl(st).A * 1.25;
    const gJin = Math.round(gain * 0.6), gDan = Math.round(gain * 0.4);
    st.body.筋骨 = Math.min(capV, st.body.筋骨 + gJin); st.body.丹田 = Math.min(capV, st.body.丹田 + gDan);
    const S = stats(st); st.hp = Math.min(st.hp, S.hpMax);
    st.load = Math.max(0, st.load - Math.round(S.safeLoad * 0.3));
    spendAP(st, 1);
    const msg = `淬体 10 天：筋骨 +${gJin}、丹田 +${gDan}（体魄上限 ${Math.round(capV)}；${seasonName(st)}${seasonIdx(st) === 3 ? '淬体+20%' : ''}）。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg };
  }
  function actGather(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    const loc = location(st);
    if (!loc.herbs || !loc.herbs.length) return { ok: false, msg: '此处无药可采。' };
    const id = loc.herbs[(st.totalXun + st.actions) % loc.herbs.length];
    const qty = 1 + (bonuses(st).gatherBonus || 0) + (idx().abode.thomas.seasonGather[seasonIdx(st)] - 1);
    addItem(st, id, qty, '中');
    spendAP(st, 1);
    const msg = `采药 10 天：获得 ${nameOf(id)} ×${qty}${seasonIdx(st) === 2 ? '（秋收+1）' : ''}。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg, items: [[id, qty]] };
  }
  function actFarm(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!isUnlocked(st, 'farm')) return { ok: false, msg: unlockHint(st, 'farm') };
    const loc = location(st);
    if (loc.features.indexOf('farm') < 0) return { ok: false, msg: '此处没有灵田（需在 青芜坞/丹霞城/灵都/旧鲸坞/清尘巷 等有灵田的地点）。' };
    const extra = (bonuses(st).farmBonus || 0);
    const sf = idx().abode.thomas.seasonFarm[seasonIdx(st)];
    const g = Math.max(1, Math.round((2 + extra) * sf));
    addItem(st, 'CAO-001', 2, '中'); addItem(st, 'CAO-003', g, '中'); addItem(st, 'HUI-01', 1, '中');
    spendAP(st, 1);
    const msg = `照料灵田 10 天：收 青芜草×2、灵谷×${g}、回元灰(药渣灰)×1。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg };
  }
  function canCraft(st, recipeId) {
    if (!isUnlocked(st, 'alchemy')) return { ok: false, why: '炉中庐尚未开启（第 3 章解锁）' };
    const r = idx().recipes[recipeId];
    if (!r) return { ok: false, why: '无此丹方' };
    if (st.furnace.tier < r.minFurnaceTier) return { ok: false, why: '炉阶不足（需 ' + ['凡炉', '灵炉', '玄炉', '天炉·归元'][r.minFurnaceTier] + '）' };
    if (st.furnace.durability < 20) return { ok: false, why: '炉壁将碎，先温炉。' };
    const stoneCost = alchemyStoneCost(st, r);
    if (st.stones < stoneCost) return { ok: false, why: '灵石不足（需 ' + stoneCost + '）' };
    for (const ing of r.ingredients) if (countId(st, ing[0]) < ing[1]) return { ok: false, why: '缺 ' + nameOf(ing[0]) + '×' + ing[1] };
    return { ok: true };
  }
  function alchemyStoneCost(st, r) { return Math.max(0, (r.stones || 0) - (st.companions.indexOf('苏青梧') >= 0 ? 1 : 0)); }
  function actAlchemy(st, recipeId) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!isUnlocked(st, 'alchemy')) return { ok: false, msg: unlockHint(st, 'alchemy') };
    const c = canCraft(st, recipeId); if (!c.ok) return { ok: false, msg: '无法炼制：' + c.why };
    const r = idx().recipes[recipeId];
    for (const ing of r.ingredients) consumeId(st, ing[0], ing[1], 'low');
    st.stones -= alchemyStoneCost(st, r);
    const summer = idx().abode.thomas.seasonAlchemyBonus[seasonIdx(st)] || 0;
    const outQty = (r.output || 1) + summer;
    addItem(st, r.pillId, outQty, '极');
    addItem(st, 'HUI-01', 1, '中');
    st.stats.pillsMade += outQty; st.stats.crafts++;
    spendAP(st, 1);
    const msg = `丹印开炉：${nameOf(r.pillId)} 极品 ×${outQty}${summer ? '（夏炎 +1）' : ''}，丹渣→药渣灰×1。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg };
  }
  function actWarmFurnace(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!isUnlocked(st, 'alchemy')) return { ok: false, msg: unlockHint(st, 'alchemy') };
    if (st.stones < 5) return { ok: false, msg: '灵石不足（温炉需 5）。' };
    if (st.furnace.durability >= st.furnace.maxDurability) return { ok: false, msg: '炉壁完好，无需温炉。' };
    st.stones -= 5;
    const warm = 30 * (1 + (bonuses(st).warmBonus || 0));
    st.furnace.durability = Math.min(st.furnace.maxDurability, Math.round(st.furnace.durability + warm));
    addItem(st, 'HUI-02', 1, '中');
    spendAP(st, 1);
    const msg = `温炉 10 天：炉壁耐久 → ${st.furnace.durability}/${st.furnace.maxDurability}（炉壁灰+1）。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg };
  }

  // ================= 八封百炼炉：炉解 / 炉铸炼器 / 药圃炉灰催生 =================
  function furnaceTierName(stOrTier) {
    const t = typeof stOrTier === 'number' ? stOrTier : ((stOrTier && stOrTier.furnace && stOrTier.furnace.tier) || 0);
    return (D().furnace.tiers[t] || D().furnace.tiers[0]).name;
  }
  function sealOpen(st, s) {
    if (s.id === 'hu') return !!(st.flags.shieldSkill || st.flags.huyin || st.furnace.tier >= 1);
    return !!st.flags[s.flag];
  }
  function sealsOf(st) { return D().furnace.seals.map(s => Object.assign({}, s, { open: sealOpen(st, s) })); }

  // 炉解：灵草/丹药/符/符材 → 源质 + 回元灰（有损耗；极品以上源质 +1）
  function lujieYield(id, quality) {
    const I = idx(), F = D().furnace.lujie;
    if (id.indexOf('HUI-') === 0) return null;
    let sy = 0, ash = 0;
    if (I.herbs[id]) { const h = I.herbs[id]; sy = Math.max(F.herb.minSy || 1, (h.tier || 1) * (F.herb.syPerTier || 1)); ash = F.herb.ash || 0; }
    else if (I.pills[id]) { const p = I.pills[id]; sy = Math.max(F.pill.minSy || 1, (p.tier || 1) * (F.pill.syPerTier || 1)); ash = F.pill.ash || 0; }
    else if (I.fu[id]) { sy = F.fu.sy || 1; ash = F.fu.ash || 0; }
    else if (I.mats[id]) { sy = F.mat.sy || 1; ash = F.mat.ash || 0; }
    else return null;
    if ((QORDER[quality] || 0) >= (F.qualityBonusRank || 3)) sy += (F.qualityBonusSy || 1);
    return { sy, ashId: F.ashId, ash };
  }
  function actLujie(st, id, quality) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!isUnlocked(st, 'lujie')) return { ok: false, msg: unlockHint(st, 'lujie') };
    if (countId(st, id) < 1) return { ok: false, msg: '背包里没有可炉解的这种物品。' };
    const lst = listId(st, id);
    let useQ = quality;
    if (useQ) { if (!lst.some(x => x.quality === useQ)) return { ok: false, msg: '背包里没有该品质的物品。' }; }
    else useQ = lst[0].quality;
    const y = lujieYield(id, useQ); if (!y) return { ok: false, msg: '此物不可炉解（回元灰本身不能再拆）。' };
    addItem(st, id, -1, useQ);
    st.furnace.sy = (st.furnace.sy || 0) + y.sy;
    if (y.ash > 0 && y.ashId) addItem(st, y.ashId, y.ash, '中');
    st.stats.lujie = (st.stats.lujie || 0) + 1;
    spendAP(st, 1);
    const msg = `炉解 ${nameOf(id)}（${useQ}品）→ 源质+${y.sy}${y.ash ? '、' + nameOf(y.ashId) + '+' + y.ash : ''}（有损耗：产出恒小于原物）。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg, sy: y.sy, ash: y.ash };
  }

  // 炉铸（炼器）：源质 + 灵草 + 灵石 → 灵宝
  function canForge(st, rid) {
    if (!isUnlocked(st, 'forge')) return { ok: false, why: '炉铸·炼器尚未解锁（第 3 章灰团打开炉中庐、器坊后）' };
    const r = idx().forge[rid]; if (!r) return { ok: false, why: '无此配方' };
    if (st.treasures.indexOf(r.treasureId) >= 0) return { ok: false, why: '已拥有 ' + nameOf(r.treasureId) };
    if (st.lv < (r.minLv || 1)) return { ok: false, why: '需 Lv' + r.minLv };
    if (st.furnace.tier < (r.minFurnaceTier || 0)) return { ok: false, why: '炉阶不足（需 ' + furnaceTierName(r.minFurnaceTier || 0) + '）' };
    if ((st.furnace.sy || 0) < r.sy) return { ok: false, why: '源质不足（需 ' + r.sy + '，现有 ' + (st.furnace.sy || 0) + '）' };
    if (st.stones < (r.stones || 0)) return { ok: false, why: '灵石不足（需 ' + r.stones + '）' };
    for (const m of (r.materials || [])) if (countId(st, m[0]) < m[1]) return { ok: false, why: '缺 ' + nameOf(m[0]) + '×' + m[1] };
    return { ok: true };
  }
  function actForge(st, rid) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!isUnlocked(st, 'forge')) return { ok: false, msg: unlockHint(st, 'forge') };
    const c = canForge(st, rid); if (!c.ok) return { ok: false, msg: '无法炉铸：' + c.why };
    const r = idx().forge[rid];
    st.furnace.sy -= r.sy; st.stones -= (r.stones || 0);
    for (const m of (r.materials || [])) consumeId(st, m[0], m[1], 'low');
    st.treasures.push(r.treasureId);
    st.stats.forges = (st.stats.forges || 0) + 1;
    autoEquipBest(st);
    spendAP(st, 1);
    const msg = `炉铸开炉：${nameOf(r.treasureId)} 成（耗 源质${r.sy} + ${(r.materials || []).map(m => nameOf(m[0]) + '×' + m[1]).join('、')} + 灵石${r.stones || 0}）。源质来自炉解，灵机守恒未凭空生。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg, treasureId: r.treasureId };
  }

  // 墙角药圃：留种播种 → 数十天成熟 → 撒回元灰催生（−20 天/次、+1 产量，至多 2 次）→ 收获
  function gardenOf(st) {
    if (!st.garden) st.garden = { plots: [null, null] };
    if (!st.garden.plots) st.garden.plots = [null, null];
    const n = D().furnace.garden.plots || 2;
    while (st.garden.plots.length < n) st.garden.plots.push(null);
    return st.garden;
  }
  function gardenCropDef(id) { return D().furnace.garden.crops.find(c => c.id === id) || null; }
  function ashCount(st) { let n = 0; for (const id of D().furnace.garden.ashKinds) n += countId(st, id); return n; }
  function consumeAsh(st) {
    for (const id of D().furnace.garden.ashKinds) if (countId(st, id) >= 1) { consumeId(st, id, 1, 'low'); return id; }
    return null;
  }
  function actPlant(st, plotIdx, cropId) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!isUnlocked(st, 'plant')) return { ok: false, msg: unlockHint(st, 'plant') };
    const g = gardenOf(st);
    if (plotIdx < 0 || plotIdx >= g.plots.length) return { ok: false, msg: '无此药圃垄位。' };
    const cur = g.plots[plotIdx];
    if (cur) return { ok: false, msg: '第 ' + (plotIdx + 1) + ' 垄还种着 ' + nameOf(cur.crop) + (cur.grow > 0 ? '（还需 ' + (cur.grow * 10) + ' 天）' : '（已成熟，先收获）') + '。' };
    const def = gardenCropDef(cropId); if (!def) return { ok: false, msg: '药圃不认这种灵草。' };
    if (st.lv < (def.minLv || 1)) return { ok: false, msg: nameOf(cropId) + ' 需 Lv' + def.minLv + ' 才能种。' };
    if (countId(st, cropId) < 1) return { ok: false, msg: '需要留 1 株 ' + nameOf(cropId) + ' 作种株（背包里没有）。' };
    consumeId(st, cropId, 1, 'low');
    g.plots[plotIdx] = { crop: cropId, grow: def.grow, total: def.grow, ash: 0 };
    spendAP(st, 1);
    const msg = `墙角药圃第 ${plotIdx + 1} 垄：留 1 株 ${nameOf(cropId)} 作种 → ${def.grow * 10} 天后成熟（基础收 ${def.yield} 株）；撒回元灰可催生。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg };
  }
  function actAsh(st, plotIdx) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!isUnlocked(st, 'plant')) return { ok: false, msg: unlockHint(st, 'plant') };
    const g = gardenOf(st); const p = g.plots[plotIdx];
    if (!p) return { ok: false, msg: '这垄还没播种。' };
    if (p.grow <= 0) return { ok: false, msg: nameOf(p.crop) + ' 已成熟，直接收获即可。' };
    const G = D().furnace.garden;
    if (p.ash >= G.maxAsh) return { ok: false, msg: '这茬回元灰已施满 ' + G.maxAsh + ' 次，再施就烧根了（要轮作/休耕）。' };
    if (ashCount(st) < 1) return { ok: false, msg: '没有回元灰（药渣灰/炉壁灰）：炼丹丹渣、炉解药渣、灵田回炉都会得。' };
    const used = consumeAsh(st);
    p.ash += 1; p.grow = Math.max(0, p.grow - G.ashStep);
    const def = gardenCropDef(p.crop);
    spendAP(st, 1);
    const msg = `撒回元灰（${nameOf(used)}）催生第 ${plotIdx + 1} 垄 ${nameOf(p.crop)}：生长 −${G.ashStep * 10} 天 → ${p.grow <= 0 ? '已成熟，可收获' : '还需 ' + (p.grow * 10) + ' 天'}；预计收 ${def.yield + p.ash} 株（${p.ash >= 2 ? '上' : '中'}品）。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg };
  }
  function actHarvest(st, plotIdx) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    const g = gardenOf(st); const p = g.plots[plotIdx];
    if (!p) return { ok: false, msg: '这垄是空的。' };
    if (p.grow > 0) return { ok: false, msg: nameOf(p.crop) + ' 还需 ' + (p.grow * 10) + ' 天才成熟（可撒回元灰催生）。' };
    const def = gardenCropDef(p.crop);
    const qty = def.yield + p.ash;
    const quality = p.ash >= 2 ? '上' : '中';
    addItem(st, p.crop, qty, quality);
    g.plots[plotIdx] = null;
    spendAP(st, 1);
    const msg = `收获第 ${plotIdx + 1} 垄：${nameOf(p.crop)} ×${qty}（${quality}品；基础 ${def.yield} + 回元灰 ${p.ash}）。地脉与灰中余机归田，收支有账。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg, items: [[p.crop, qty, quality]] };
  }
  function tickGarden(st) {
    if (!st.garden || !st.garden.plots) return;
    for (let i = 0; i < st.garden.plots.length; i++) {
      const p = st.garden.plots[i];
      if (p && p.grow > 0) { p.grow -= 1; if (p.grow === 0) log(st, `〔药圃〕第 ${i + 1} 垄 ${nameOf(p.crop)} 成熟（施灰 ${p.ash} 次），可收获。`); }
    }
  }

  // ================= 剧情对话（序章 / 章节演出） =================
  function queueScene(st, id) {
    if (!id || !idx().scenes[id]) return;
    if (!st.seenScenes) st.seenScenes = {};
    if (!st.sceneQueue) st.sceneQueue = [];
    if (st.seenScenes[id] || st.sceneQueue.indexOf(id) >= 0) return;
    st.sceneQueue.push(id);
  }
  function nextScene(st) { return (st.sceneQueue && st.sceneQueue.length) ? idx().scenes[st.sceneQueue[0]] : null; }
  function finishScene(st) {
    if (!st.sceneQueue || !st.sceneQueue.length) return null;
    const id = st.sceneQueue.shift();
    st.seenScenes = st.seenScenes || {}; st.seenScenes[id] = true;
    const sc = idx().scenes[id];
    if (sc) log(st, `【剧情】${sc.title}（${sc.lines.length} 句；可在「📖 编年史 → 剧情回放」重看）`);
    return nextScene(st);
  }
  function skipScenes(st) {
    if (!st.sceneQueue || !st.sceneQueue.length) return 0;
    st.seenScenes = st.seenScenes || {};
    let n = 0;
    while (st.sceneQueue.length) { const id = st.sceneQueue.shift(); st.seenScenes[id] = true; n++; }
    return n;
  }
  function migrate(st) {
    if (!st.furnace) st.furnace = { tier: 0, durability: 100, maxDurability: 100, sy: 0 };
    if (st.furnace.sy == null) st.furnace.sy = 0;
    if (!st.garden) st.garden = { plots: [null, null] };
    if (!st.garden.plots) st.garden.plots = [null, null];
    while (st.garden.plots.length < (D().furnace.garden.plots || 2)) st.garden.plots.push(null);
    if (!st.sceneQueue) st.sceneQueue = [];
    if (!st.seenScenes) st.seenScenes = {};
    if (!st.stats) st.stats = {};
    if (st.stats.lujie == null) st.stats.lujie = 0;
    if (st.stats.forges == null) st.stats.forges = 0;
    const idxDone = st.questIndex || 0;
    if (idxDone >= 2) ['u_explore', 'u_market', 'u_furnace', 'u_lujie', 'u_plant'].forEach(f => { st.flags[f] = true; });
    if (idxDone >= 6) ['danyin', 'u_alchemy', 'u_fu', 'u_tech', 'u_forge'].forEach(f => { st.flags[f] = true; });
    return st;
  }
  function actRest(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    const S = stats(st); st.hp = S.hpMax; st.mp = S.mpMax; st.load = 0;
    if (st.injury > 0) st.injury = Math.max(0, st.injury - 1);
    spendAP(st, 1);
    const msg = `休整 10 天：气血/灵力回满，负荷清零${st.injury ? '，伤势尚需 ' + (st.injury * 10) + ' 天' : ''}。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg };
  }
  function usePill(st, id) {
    if (st.ended) return { ok: false, msg: '此生已终。' };
    const p = idx().pills[id];
    if (!p) return { ok: false, msg: '无此丹。' };
    if (countId(st, id) < 1) return { ok: false, msg: '没有 ' + p.name + '。' };
    if (p.type === 'break') return { ok: false, msg: '破境物在道试突破时自动使用。' };
    if (p.type === 'cultivate') return { ok: false, msg: '聚气丹在「修炼」时自动服用。' };
    const lst = listId(st, id); const q = lst[0].quality;
    const li = lvl(st); const S = stats(st); const eff = p.effect || {};
    const over = p.tier > realmIdx(st) + 1;
    const weak = st.toxin >= 3;
    let m = qf(q); if (over) m *= 0.5; if (weak) m *= 0.5;
    const parts = [];
    if (eff.healPct) { const h = Math.round(S.hpMax * eff.healPct / 100 * m * (1 + S.healPct)); st.hp = Math.min(S.hpMax, st.hp + h); parts.push('气血+' + h); }
    if (eff.mpPct) { const mp = Math.round(S.mpMax * eff.mpPct / 100 * m); st.mp = Math.min(S.mpMax, st.mp + mp); parts.push('灵力+' + mp); }
    if (eff.toxinDown) { st.toxin = Math.max(0, r1(st.toxin - eff.toxinDown * m)); parts.push('丹毒-' + r1(eff.toxinDown * m)); }
    if (eff.loadDownPct) { st.load = Math.max(0, st.load - Math.round(S.safeLoad * eff.loadDownPct / 100 * m)); parts.push('负荷↓'); }
    if (eff.body) { const capV = 2 * li.A * 1.25; for (const k in eff.body) { const g = Math.round(eff.body[k] * m); st.body[k] = Math.min(capV, st.body[k] + g); parts.push(k + '+' + g); } }
    if (eff.lifespanPct) {
      const steps = [0.10, 0.05, 0.025, 0.0125]; const n = st.lifeUses || 0;
      const add = Math.min(0.5 - (st.lifeBonus || 0), steps[Math.min(n, steps.length - 1)]);
      if (add > 0) { st.lifeBonus = (st.lifeBonus || 0) + add; st.lifeUses = n + 1; st.lifespan = Math.round(realmOfLv(st.lv).lifespan * (1 + st.lifeBonus)); parts.push('寿元→' + st.lifespan + ' 岁'); } else parts.push('药力已尽');
    }
    if (p.type === 'story' && eff.revive) return { ok: false, msg: '九转还魂丹会在战败时自动保命。' };
    consumeId(st, id, 1, 'low');
    st.toxin = Math.min(3, r1(st.toxin + (QTOXIN[q] || 0.8)));
    st.load += Math.round((TIER_LOAD[p.tier] || 8) * (over ? 2 : 1));
    const S2 = stats(st);
    let note = '';
    if (weak) note += '（丹毒已满 3 层：药效减半）';
    if (over) note += '（越阶服丹：负荷×2、药效减半）';
    const msg = `服 ${p.name}（${q}品）：${parts.join('，') || '药力化开'}${note}。丹毒 ${st.toxin} 层，负荷 ${Math.round(st.load / S2.safeLoad * 100)}%。`;
    log(st, msg);
    return { ok: true, msg };
  }

  // ================= 灵符（符室制符 / 战斗与平日使用） =================
  function canFuCraft(st, recipeId) {
    if (!isUnlocked(st, 'fu')) return { ok: false, why: '尚未学识制符（第 3 章解锁）' };
    const r = (D().fu.recipes || []).find(x => x.id === recipeId);
    if (!r) return { ok: false, why: '无此符方' };
    if (st.stones < (r.stones || 0)) return { ok: false, why: '灵石不足' };
    for (const ing of r.ingredients) if (countId(st, ing[0]) < ing[1]) return { ok: false, why: '缺 ' + nameOf(ing[0]) + '×' + ing[1] };
    return { ok: true };
  }
  function actFuCraft(st, recipeId) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!isUnlocked(st, 'fu')) return { ok: false, msg: unlockHint(st, 'fu') };
    const c = canFuCraft(st, recipeId); if (!c.ok) return { ok: false, msg: '无法制符：' + c.why };
    const r = D().fu.recipes.find(x => x.id === recipeId);
    for (const ing of r.ingredients) consumeId(st, ing[0], ing[1], 'low');
    st.stones -= (r.stones || 0);
    addItem(st, r.fuId, r.output || 1, '中');
    st.stats.fuMade += (r.output || 1);
    spendAP(st, 1);
    const msg = `制符 10 天：${nameOf(r.fuId)} ×${r.output || 1}（${r.desc}）。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg };
  }
  function useTalisman(st, id) {
    if (st.ended) return { ok: false, msg: '此生已终。' };
    const f = idx().fu[id];
    if (!f) return { ok: false, msg: '无此符。' };
    if (countId(st, id) < 1) return { ok: false, msg: '没有 ' + f.name + '。' };
    if (id === 'FU-011') {
      const S = stats(st); consumeId(st, id, 1, 'low');
      const h = Math.round(S.hpMax * 0.10 * (1 + S.healPct)); st.hp = Math.min(S.hpMax, st.hp + h);
      st.toxin = Math.max(0, r1(st.toxin - 1));
      const msg = `使用 ${f.name}：气血+${h}，丹毒-1 层。`;
      log(st, msg); return { ok: true, msg };
    }
    return { ok: false, msg: f.name + ' 需在战斗中由「自动战斗」使用。' };
  }

  // ================= 灵食（厨房） =================
  function canCook(st, foodId) {
    if (!isUnlocked(st, 'abode')) return { ok: false, why: '尚未获得洞府（第 6 章解锁）' };
    const fd = idx().foods[foodId]; if (!fd) return { ok: false, why: '无此食谱' };
    if ((st.abode.lv.chufang || 0) < 1) return { ok: false, why: '需先在洞府升级「厨房」' };
    if (!abodeSite(st)) return { ok: false, why: '需在有厨房的洞府/据点' };
    for (const m of fd.materials) if (countId(st, m[0]) < m[1]) return { ok: false, why: '缺 ' + nameOf(m[0]) + '×' + m[1] };
    return { ok: true };
  }
  function actCook(st, foodId) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    const c = canCook(st, foodId); if (!c.ok) return { ok: false, msg: '无法烹饪：' + c.why };
    const fd = idx().foods[foodId];
    for (const m of fd.materials) consumeId(st, m[0], m[1], 'low');
    addItem(st, foodId, fd.output || 1, '中');
    st.stats.foods += (fd.output || 1);
    spendAP(st, 1);
    const msg = `厨房忙 10 天：${fd.name} ×${fd.output || 1}。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg };
  }
  function useFood(st, id) {
    if (st.ended) return { ok: false, msg: '此生已终。' };
    const fd = idx().foods[id];
    if (!fd) return { ok: false, msg: '无此灵食。' };
    if (countId(st, id) < 1) return { ok: false, msg: '没有 ' + fd.name + '。' };
    const S = stats(st); const eff = fd.effect || {}; const parts = [];
    if (eff.healPct) { const h = Math.round(S.hpMax * eff.healPct / 100 * (1 + S.healPct)); st.hp = Math.min(S.hpMax, st.hp + h); parts.push('气血+' + h); }
    if (eff.loadDownPct) { st.load = Math.max(0, st.load - Math.round(S.safeLoad * eff.loadDownPct / 100)); parts.push('负荷↓'); }
    if (eff.atkBuffNext) { st.buff.atkNext = Math.min(0.3, (st.buff.atkNext || 0) + eff.atkBuffNext); parts.push('下场战斗出力+' + Math.round(eff.atkBuffNext * 100) + '%'); }
    if (eff.cultBuff) { st.buff.cultTurns = Math.max(st.buff.cultTurns || 0, eff.cultBuff); st.buff.cultPct = eff.cultPct || 0.10; parts.push('修速+' + Math.round((eff.cultPct || 0.1) * 100) + '%×' + (eff.cultBuff * 10) + '天'); }
    consumeId(st, id, 1, 'low');
    if (eff.toxinDown) { st.toxin = Math.max(0, r1(st.toxin - eff.toxinDown)); parts.push('丹毒-' + eff.toxinDown); }
    const msg = `吃了 ${fd.name}：${parts.join('，') || '暖心暖胃'}。`;
    log(st, msg);
    return { ok: true, msg };
  }

  // ================= 洞府归庐（每 10 天经营 / 天衡账本） =================
  function facLv(st, id) { return (st.abode.lv[id] || 0); }
  function abodeSite(st) { const f = location(st).features; return f.indexOf('farm') >= 0 || f.indexOf('sect') >= 0; }
  function abodeSupply(st) { return ABODE_LOCS[st.loc] || 60; }
  function abodePreview(st) {
    const I = idx(); const th = I.abode.thomas; const L = st.abode.lv;
    const gatherCap = abodeSupply(st);
    const gather = I.abode.facilities.find(f => f.id === 'juling').gather[(L.juling || 1) - 1];
    const upkeep = (L.juling + L.lingtian + L.danfang + (L.fushi || 0) + (L.cuiti || 0) + (L.yuling || 0) + (L.chufang || 0)) * I.abode.ledger.maintainPerLv + st.companions.length * I.abode.ledger.companionCost;
    const plots = I.abode.facilities.find(f => f.id === 'lingtian').plots[(L.lingtian || 1) - 1];
    const n = Math.max(1, Math.round(plots * (1 + 0.05 * st.abode.fieldPower) * th.seasonFarm[seasonIdx(st)] * (st.abode.turbidity >= 20 ? 0.8 : 1)));
    let HUI = (L.danfang >= 1 ? 1 : 0) + (L.danfang >= 2 ? 1 : 0) + (st.companions.indexOf('苏青梧') >= 0 ? 1 : 0);
    return { gather, gatherCap, upkeep, net: gather - upkeep, plots, harvest: n, HUI, season: th.seasonNames[seasonIdx(st)], tide: tideName(st) };
  }
  function actUpgrade(st, facId) {
    if (st.ended) return { ok: false, msg: '此生已终。' };
    if (!isUnlocked(st, 'abode')) return { ok: false, msg: unlockHint(st, 'abode') };
    const f = idx().abode.facilities.find(x => x.id === facId);
    if (!f) return { ok: false, msg: '无此设施。' };
    if (!abodeSite(st)) return { ok: false, msg: '需在有洞府/灵田的地点（青芜坞/丹霞城/灵都/旧鲸坞/清尘巷）。' };
    const lv = facLv(st, facId);
    if (lv >= f.maxLv) return { ok: false, msg: f.name + ' 已满级。' };
    const cost = f.costs[lv];
    if (st.stones < cost) return { ok: false, msg: '灵石不足（升级需 ' + cost + '）。' };
    st.stones -= cost; st.abode.lv[facId] = lv + 1;
    log(st, `洞府升级：${f.name} → Lv${lv + 1}（-${cost} 灵石）。${f.desc}`);
    return { ok: true, msg: `${f.name} 升到 Lv${lv + 1}（-${cost} 灵石）。` };
  }
  function setCrop(st, plotIdx, cropId) {
    if (!isUnlocked(st, 'farm')) return { ok: false, msg: unlockHint(st, 'farm') };
    const c = idx().abode.crops.find(x => x.id === cropId);
    if (!c) return { ok: false, msg: '无此作物。' };
    if (st.lv < c.minLv) return { ok: false, msg: '境界不足（' + c.name + ' 需 Lv' + c.minLv + '）。' };
    st.abode.crops[plotIdx % st.abode.crops.length] = cropId;
    log(st, `灵田改种：第${(plotIdx % st.abode.crops.length) + 1} 垄 → ${c.name}。`);
    return { ok: true, msg: '已改种 ' + c.name };
  }
  function actAbode(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!isUnlocked(st, 'abode')) return { ok: false, msg: unlockHint(st, 'abode') };
    if (!abodeSite(st)) return { ok: false, msg: '此处没有洞府（需在 青芜坞/丹霞城/灵都/旧鲸坞/清尘巷/浮光海等有灵田之处）。' };
    const I = idx(); const th = I.abode.thomas; const lg = I.abode.ledger; const L = st.abode.lv;
    const lines = [];
    // 1) 聚灵阵采灵机
    const gatherCap = abodeSupply(st);
    const gatherRaw = I.abode.facilities.find(f => f.id === 'juling').gather[(L.juling || 1) - 1];
    const gather = Math.min(gatherRaw, gatherCap);
    let healthDelta = 0, turbDelta = lg.turbidityPerXun;
    if (gather > gatherCap * 0.9) { healthDelta -= 10; turbDelta += 3; lines.push(`聚灵阵采 ${gather}/${gatherCap} 超过 90% → 地脉疲劳（健康-10，浊气+3）`); }
    else { healthDelta += 5; lines.push(`聚灵阵采 ${gather} 当量（≤${gatherCap}，健康的 90%）→ 地脉回补，健康+5`); }
    st.abode.health = Math.max(0, Math.min(100, st.abode.health + healthDelta));
    // 2) 灵田
    const plots = I.abode.facilities.find(f => f.id === 'lingtian').plots[(L.lingtian || 1) - 1];
    const n = Math.max(1, Math.round(plots * (1 + 0.05 * st.abode.fieldPower) * th.seasonFarm[seasonIdx(st)] * (st.abode.turbidity >= 20 ? 0.8 : 1)));
    const crop0 = st.abode.crops[0] || 'CAO-001', crop1 = st.abode.crops[1] || 'CAO-003';
    addItem(st, 'CAO-003', n, '中');
    // 两种作物：偶/奇垄
    const half = Math.floor(n / 2), rest = n - half;
    if (half > 0) addItem(st, crop0, half, '中');
    if (rest > 0) addItem(st, crop1, rest, '中');
    let cropBonus = 0;
    if (st.companions.indexOf('桑禾') >= 0) { addItem(st, crop1, plots, '中'); cropBonus = plots; }
    lines.push(`灵田 ${plots} 块（${th.seasonNames[seasonIdx(st)]}，田力 ${st.abode.fieldPower}）：灵谷×${n} + ${nameOf(crop0)}×${half} + ${nameOf(crop1)}×${rest + cropBonus}${cropBonus ? '（桑禾驻守+' + cropBonus + '）' : ''}`);
    // 田力：用回元灰
    if (countId(st, 'HUI-01') >= 1 && st.abode.fieldPower < 3) { consumeId(st, 'HUI-01', 1, 'low'); st.abode.fieldPower++; lines.push(`施用回元灰：田力 → ${st.abode.fieldPower}（每点 +5% 产量）`); }
    else if (countId(st, 'HUI-01') >= 1 && st.abode.fieldPower >= 3) { consumeId(st, 'HUI-01', 1, 'low'); lines.push('田力已满 3：回元灰照施，稳田养地'); }
    // 3) 丹房 / 符室
    let hui = (L.danfang >= 1 ? 1 : 0) + (L.danfang >= 2 ? 1 : 0) + (st.companions.indexOf('苏青梧') >= 0 ? 1 : 0);
    if (hui > 0) { addItem(st, 'HUI-01', hui, '中'); lines.push(`丹房回炉：药渣灰+${hui}`); }
    if ((L.fushi || 0) >= 1 && st.companions.indexOf('谢观澜') >= 0) {
      const k = (L.fushi >= 2 ? 2 : 1);
      addItem(st, 'MAT-FUZHI', k, '中'); addItem(st, 'MAT-LINGMO', k, '中');
      lines.push(`符室（谢观澜驻守）：符纸+${k}、灵墨+${k}`);
    }
    // 4) 淬体室
    if ((L.cuiti || 0) >= 1) {
      const capV = 2 * lvl(st).A * 1.25;
      const g = Math.round((QUENCH_GAIN[lvl(st).realm] || 2) * 0.6 * (1 + 0.25 * (L.cuiti - 1)));
      const gj = Math.max(1, Math.round(g * 0.6)), gd = Math.max(1, Math.round(g * 0.4));
      st.body.筋骨 = Math.min(capV, st.body.筋骨 + gj); st.body.丹田 = Math.min(capV, st.body.丹田 + gd);
      lines.push(`淬体室 Lv${L.cuiti}：全队淬体 筋骨+${gj}、丹田+${gd}`);
    }
    // 5) 育灵室
    if ((L.yuling || 0) >= 1 && st.pets.length) {
      let target = st.pets[0], low = 999;
      for (const p of st.pets) { const lvp = st.petLv[p] || 0; if (lvp < 2 && lvp < low) { low = lvp; target = p; } }
      if (low < 2 || (st.petLv[target] || 0) < 2) {
        st.petGrowth[target] = (st.petGrowth[target] || 0) + 1 + (st.companions.indexOf('白阿离') >= 0 ? 1 : 0);
        while (st.petGrowth[target] >= 3 && (st.petLv[target] || 0) < 2) { st.petGrowth[target] -= 3; st.petLv[target] = (st.petLv[target] || 0) + 1; lines.push(`灵宠 ${nameOf(target)} 成长 → 第 ${st.petLv[target]} 阶（被动 ×${1 + 0.25 * st.petLv[target]}）`); }
        lines.push(`育灵室：${nameOf(target)} 成长 +1（${st.petGrowth[target] || 0}/3）`);
      }
    }
    // 6) 账本
    const upkeep = (L.juling + L.lingtian + L.danfang + (L.fushi || 0) + (L.cuiti || 0) + (L.yuling || 0) + (L.chufang || 0)) * lg.maintainPerLv + st.companions.length * lg.companionCost;
    const net = gather - upkeep;
    st.stones = Math.max(0, st.stones + net);
    st.abode.turbidity = Math.min(100, st.abode.turbidity + turbDelta);
    if (st.abode.turbidity >= lg.turbidityLimit) { st.abode.health = Math.max(0, st.abode.health - 5); lines.push(`浊气 ${st.abode.turbidity} ≥ ${lg.turbidityLimit}：地脉健康-5，灵田减产 20%（可用「清浊」）`); }
    lines.push(`天衡账本：储备 +${net}（采 ${gather} − 维护/口粮 ${upkeep}）→ 灵石 ${st.stones}；浊气 ${st.abode.turbidity}`);
    st.abode.lastLedger = { gather, upkeep, net, turbidity: st.abode.turbidity, health: st.abode.health, fieldPower: st.abode.fieldPower };
    st.stats.abodeRuns = (st.stats.abodeRuns || 0) + 1;
    spendAP(st, 1);
    const msg = '【归庐 10 天】' + lines.join('；') + '。';
    log(st, msg); checkQuests(st);
    return { ok: true, msg, ledger: lines };
  }
  function actPurge(st) {
    if (st.ended) return { ok: false, msg: '此生已终。' };
    if (!isUnlocked(st, 'abode')) return { ok: false, msg: unlockHint(st, 'abode') };
    const lg = idx().abode.ledger;
    if (st.abode.turbidity <= 0) return { ok: false, msg: '浊气为 0，无需清浊。' };
    if (st.stones < lg.purgeCost) return { ok: false, msg: '灵石不足（清浊需 ' + lg.purgeCost + '）。' };
    st.stones -= lg.purgeCost; st.abode.turbidity = Math.max(0, st.abode.turbidity - lg.purgeAmount);
    const msg = `清浊：化浊丹+净蚀灰理了一遍地脉，浊气 −${lg.purgeAmount} → ${st.abode.turbidity}。`;
    log(st, msg); return { ok: true, msg };
  }
  function actWeitan(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!isUnlocked(st, 'abode')) return { ok: false, msg: unlockHint(st, 'abode') };
    if ((st.abode.lv.chufang || 0) < 1) return { ok: false, msg: '需先在洞府升级「厨房」，才有一张围炉的桌子。' };
    if (!abodeSite(st)) return { ok: false, msg: '需在有洞府/灵田的地点。' };
    if (st.totalXun - (st.flags.lastWeitanXun == null ? -99 : st.flags.lastWeitanXun) < 3) return { ok: false, msg: '前几天才围过炉，过 30 天再聊。' };
    st.flags.lastWeitanXun = st.totalXun;
    // 道心：补最低的一念
    const keys = ['护', '问', '容']; let low = keys[0]; for (const k of keys) if ((st.dao[k] || 0) < (st.dao[low] || 0)) low = k;
    st.dao[low] = (st.dao[low] || 0) + 1;
    st.buff.cultTurns = Math.max(st.buff.cultTurns || 0, 2); st.buff.cultPct = 0.10;
    const S = stats(st); st.load = Math.max(0, st.load - Math.round(S.safeLoad * 0.3));
    spendAP(st, 1);
    const msg = `围炉夜话：四个人围着一锅灵谷粥，把心事说成了笑话。道心·${low} +1；下 20 天修速 +10%、负荷回落。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg };
  }

  // ================= 宗门（百炉宗） =================
  function sectRank(st) { return idx().sect.ranks[st.sect.tier] || idx().sect.ranks[0]; }
  function actSectRun(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!st.sect.founded) return { ok: false, msg: '尚未开宗（第 15 章「开山·百炉宗」后解锁）。' };
    if (st.sect.tier < 3 && st.lv >= 81) { st.sect.tier = 3; st.sect.disciples = Math.max(st.sect.disciples, 1200); log(st, '【宗门】四界分号齐备，百炉宗升格「大宗」。'); }
    const rank = sectRank(st);
    const inc = rank.reservePerXun;
    st.sect.reserve += inc; st.sect.gongxun += rank.gongxunPerXun;
    st.sect.disciples = Math.min(rank.disciplesCap, st.sect.disciples + 1);
    spendAP(st, 1);
    const msg = `【宗门 10 天】${rank.name}：弟子 ${st.sect.disciples}/${rank.disciplesCap}，公共储备 +${inc} → ${st.sect.reserve}，炉勋 +${rank.gongxunPerXun} → ${st.sect.gongxun}。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg };
  }
  function actSectRecruit(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!st.sect.founded) return { ok: false, msg: '尚未开宗。' };
    const rank = sectRank(st);
    if (st.sect.disciples >= rank.disciplesCap) return { ok: false, msg: '弟子已满员（' + rank.disciplesCap + '）。' };
    if (st.stones < rank.recruitCost) return { ok: false, msg: '灵石不足（收徒需 ' + rank.recruitCost + '）。' };
    st.stones -= rank.recruitCost;
    const gain = Math.min(rank.recruitGain, rank.disciplesCap - st.sect.disciples);
    st.sect.disciples += gain;
    spendAP(st, 1);
    const msg = `收徒 10 天：招入 ${gain} 名弟子（有脉无类，废料不废）→ 弟子 ${st.sect.disciples}/${rank.disciplesCap}。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg };
  }
  function actSectTask(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!st.sect.founded) return { ok: false, msg: '尚未开宗。' };
    const t = idx().sect.tasks; const tier = st.sect.tier;
    if (st.sect.disciples < t.minDisciples[tier]) return { ok: false, msg: '弟子不足（需 ' + t.minDisciples[tier] + ' 人）。' };
    const gx = t.gongxunPerTier[tier], sn = t.stonesPerTier[tier];
    st.sect.gongxun += gx; st.stones += sn;
    spendAP(st, 1);
    const msg = `派遣宗门任务 10 天：外坊订单/净蚀/护送——炉勋 +${gx}，灵石 +${sn}。`;
    log(st, msg); checkQuests(st);
    return { ok: true, msg };
  }
  function actSectExchange(st, exId) {
    if (st.ended) return { ok: false, msg: '此生已终。' };
    if (!st.sect.founded) return { ok: false, msg: '尚未开宗。' };
    const ex = idx().sect.exchange.find(x => x.id === exId);
    if (!ex) return { ok: false, msg: '无此兑换。' };
    if (st.sect.gongxun < ex.cost) return { ok: false, msg: '炉勋不足（需 ' + ex.cost + '）。' };
    st.sect.gongxun -= ex.cost;
    if (ex.stones) st.stones += ex.stones;
    if (ex.items) for (const it of ex.items) addItem(st, it[0], it[1], it[2] || '中');
    const msg = `炉勋兑换：${ex.name}（-${ex.cost} 炉勋，余 ${st.sect.gongxun}）。`;
    log(st, msg);
    return { ok: true, msg };
  }
  function actSectTournament(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!st.sect.founded) return { ok: false, msg: '尚未开宗。' };
    const A0 = A(st);
    const enemy = { id: 'sect-champion', name: '宗门擂主', lv: st.lv, kind: 'elite', weak: null, A: A0, hp: Math.round(6 * A0), atk: Math.round(1.3 * A0), def: Math.round(0.65 * A0), lingDef: Math.round(0.6 * A0), chargeMult: 2.2, chargeEvery: 4, poZhan: 4, exp: 0, stones: 0, mech: '宗门大比：切磋点到为止' };
    const res = autoFight(st, enemy);
    const t = idx().sect.tournament; const tier = st.sect.tier;
    if (res.win) {
      const gx = t.gongxunPerTier[tier], sn = t.stonesPerTier[tier];
      st.sect.gongxun += gx; st.stones += sn; st.sect.reputation += 1; st.sect.tournaments++;
      res.lines.push(`大比获胜：炉勋 +${gx}，灵石 +${sn}，声望 +1。`);
      log(st, `【宗门大比】胜！炉勋+${gx}、灵石+${sn}、声望+1。`);
    } else { res.lines.push('大比落败：弟子们说掌门今天只是让着他们。'); log(st, '【宗门大比】落败。'); }
    spendAP(st, 1); checkQuests(st);
    return Object.assign({ ok: true, enemy: 'sect-champion' }, res);
  }
  function actSectDefend(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!st.sect.founded) return { ok: false, msg: '尚未开宗。' };
    const A0 = A(st);
    const base = { id: 'sect-raider', name: '犯山敌军', lv: st.lv, kind: 'elite', weak: null, A: A0, hp: Math.round(8 * A0), atk: Math.round(1.3 * A0), def: Math.round(0.65 * A0), lingDef: Math.round(0.6 * A0), chargeMult: 2.2, chargeEvery: 4, poZhan: 4, exp: 0, stones: 0, mech: '守山战：护山大阵三足，守满三波' };
    const r = runWaves(st, base, '守山战');
    if (r.win) {
      const gx = 15 * (st.sect.tier + 1), sn = 60 * (st.sect.tier + 1);
      st.sect.gongxun += gx; st.stones += sn; st.sect.defends++;
      r.lines.push(`守山成功：炉勋 +${gx}，灵石 +${sn}。`);
      log(st, `【守山战】三波击退，炉勋+${gx}、灵石+${sn}。`);
    }
    spendAP(st, 1); checkQuests(st);
    return Object.assign({ ok: true, enemy: 'sect-raider' }, r);
  }

  // ================= 坊市 =================
  function canMarket(st) { return true; }
  function priceBuy(st, kind, id, quality) {
    const I = idx(); quality = quality || '中';
    if (kind === 'pill') { const p = I.pills[id]; if (!p || !p.price) return null; return Math.round(p.price * (QCOEF[quality] / 1.2)); }
    if (kind === 'herb') { const h = I.herbs[id]; if (!h || !h.priceBuy) return null; return h.priceBuy; }
    if (kind === 'treasure') { const t = I.treasures[id]; if (!t || !t.price) return null; return t.price; }
    if (kind === 'mat') { const m = I.mats[id]; if (!m) return null; return m.price; }
    return null;
  }
  function marketList(st) {
    const I = idx();
    const maxTier = Math.max(1, Math.min(9, Math.floor((st.lv + 5) / 6)));
    const pills = Object.values(I.pills).filter(p => p.price > 0 && p.tier <= maxTier).map(p => ({ id: p.id, name: p.name, type: p.type, price: p.price, tier: p.tier }));
    const herbs = Object.values(I.herbs).filter(h => h.priceBuy > 0 && h.tier <= maxTier).map(h => ({ id: h.id, name: h.name, price: h.priceBuy, tier: h.tier }));
    const treasures = Object.values(I.treasures).filter(t => t.price > 0).map(t => ({ id: t.id, name: t.name, price: t.price }));
    const mats = Object.values(I.mats).map(m => ({ id: m.id, name: m.name, price: m.price }));
    return { pills, herbs, treasures, mats };
  }
  function buy(st, kind, id, quality) {
    if (!isUnlocked(st, 'market')) return { ok: false, msg: unlockHint(st, 'market') };
    quality = quality || '中';
    const pr = priceBuy(st, kind, id, quality);
    if (pr == null) return { ok: false, msg: '不卖此物。' };
    if (st.stones < pr) return { ok: false, msg: '灵石不足（需 ' + pr + '）。' };
    st.stones -= pr;
    if (kind === 'pill') addItem(st, id, 1, quality);
    else if (kind === 'herb') addItem(st, id, 1, '中');
    else if (kind === 'mat') addItem(st, id, 1, '中');
    else if (kind === 'treasure') { if (st.treasures.indexOf(id) < 0) st.treasures.push(id); }
    log(st, `买入 ${nameOf(id)}${kind === 'pill' ? '（' + quality + '品）' : ''}，花费 ${pr} 灵石。`);
    return { ok: true, msg: `买入 ${nameOf(id)}。`, id };
  }
  function sell(st, kind, id) {
    if (!isUnlocked(st, 'market')) return { ok: false, msg: unlockHint(st, 'market') };
    const I = idx();
    if (kind === 'pill') {
      if (countId(st, id) < 1) return { ok: false, msg: '没有此丹。' };
      const p = I.pills[id]; if (!p || !p.sell) return { ok: false, msg: '不收此丹。' };
      const lst = listId(st, id); const q = lst[0].quality;
      consumeId(st, id, 1, 'low');
      const pr = Math.max(1, Math.round(p.sell * (QCOEF[q] / 1.2)));
      st.stones += pr; log(st, `卖出 ${p.name}（${q}品），得 ${pr} 灵石。`);
      return { ok: true, msg: `卖出 ${p.name}，得 ${pr} 灵石。` };
    }
    if (kind === 'herb') {
      if (countId(st, id) < 1) return { ok: false, msg: '没有此物。' };
      const h = I.herbs[id]; if (!h || !h.priceSell) return { ok: false, msg: '不收此物。' };
      consumeId(st, id, 1, 'low'); st.stones += h.priceSell;
      log(st, `卖出 ${h.name}，得 ${h.priceSell} 灵石。`);
      return { ok: true, msg: `卖出 ${h.name}，得 ${h.priceSell} 灵石。` };
    }
    return { ok: false, msg: '不收。' };
  }
  function equip(st, slot, id) {
    if (!isUnlocked(st, 'tech')) return { ok: false, msg: unlockHint(st, 'tech') };
    if (slot === 'main' || slot === 'body' || slot === 'art') {
      if (!hasTech(st, id)) return { ok: false, msg: '未学会该功法。' };
      const t = idx().techs[id];
      if (slot === 'main' && t.kind !== 'main') return { ok: false, msg: '不是心法。' };
      if (slot === 'body' && t.kind !== 'body') return { ok: false, msg: '不是炼体功。' };
      if (slot === 'art' && t.kind !== 'art') return { ok: false, msg: '不是术法。' };
      st.equip[slot] = id;
      log(st, `装备${slot === 'main' ? '主修' : slot === 'body' ? '炼体功' : '术法'}：${t.name}。`);
      return { ok: true, msg: '已装备 ' + t.name };
    }
    if (slot === 'treasure') {
      if (st.treasures.indexOf(id) < 0) return { ok: false, msg: '未拥有该灵宝。' };
      st.equip.treasure = id; log(st, `装备灵宝：${nameOf(id)}。`);
      return { ok: true, msg: '已装备 ' + nameOf(id) };
    }
    return { ok: false, msg: '未知槽位。' };
  }
  function bestArt(st) { let best = null; for (const t of st.techniques) { const tech = idx().techs[t]; if (tech && tech.kind === 'art' && (!best || tech.mult > best.mult)) best = tech; } return best; }
  function autoEquipBest(st) {
    let bm = null; for (const t of st.techniques) { const x = idx().techs[t]; if (x && x.kind === 'main' && (!bm || x.coef > bm.coef || (x.unify && x.coef >= bm.coef))) bm = x; }
    if (bm) st.equip.main = bm.id;
    let bb = null; for (const t of st.techniques) { const x = idx().techs[t]; if (x && x.kind === 'body' && (!bb || x.quenchBonus > bb.quenchBonus)) bb = x; }
    if (bb) st.equip.body = bb.id;
    const ba = bestArt(st); if (ba) st.equip.art = ba.id;
    let bt = null; for (const t of st.treasures) { const x = idx().treasures[t]; if (!bt || (x.price || 0) > (idx().treasures[bt].price || 0)) bt = t; }
    if (bt) st.equip.treasure = bt;
  }

  // ================= 任务 / 支线 / 移动 / 结局 / 周目 =================
  function questDone(st, q) {
    if (q.type === 'go') return st.loc === q.loc && st.lv >= (q.lvReq || 0) && (st.actions || 0) >= (q.minActions || 0);
    if (q.type === 'fight') return (st.kills[q.target] || 0) >= 1;
    if (q.type === 'boss') return !!st.bossKilled[q.target];
    if (q.type === 'item') return countId(st, q.target) >= (q.qty || 1) && st.lv >= (q.lvReq || 0);
    if (q.type === 'trial') return st.lv >= q.target;
    return false;
  }
  function applyReward(st, r) {
    if (!r) return;
    if (r.stones) st.stones += r.stones;
    if (r.sy) st.furnace.sy = (st.furnace.sy || 0) + r.sy;
    if (r.items) for (const it of r.items) addItem(st, it[0], it[1], it[2] || '中');
    if (r.companions) for (const c of r.companions) if (st.companions.indexOf(c) < 0) st.companions.push(c);
    if (r.pets) for (const p of r.pets) if (st.pets.indexOf(p) < 0) { st.pets.push(p); st.petLv[p] = st.petLv[p] || 0; st.petGrowth[p] = st.petGrowth[p] || 0; }
    if (r.flames) for (const f of r.flames) if (st.flames.indexOf(f) < 0) st.flames.push(f);
    if (r.spirits) for (const s of r.spirits) if (st.spirits.indexOf(s) < 0) st.spirits.push(s);
    if (r.techniques) for (const t of r.techniques) if (st.techniques.indexOf(t) < 0) { st.techniques.push(t); if (t === 'XG-73') st.flags.unified = true; }
    if (r.treasure && st.treasures.indexOf(r.treasure) < 0) st.treasures.push(r.treasure);
    if (r.furnaceTier != null && r.furnaceTier > st.furnace.tier) {
      st.furnace.tier = r.furnaceTier;
      st.furnace.maxDurability = [100, 150, 220, 300][r.furnaceTier];
      st.furnace.durability = st.furnace.maxDurability;
    }
    if (r.flags) for (const f of r.flags) {
      st.flags[f] = true;
      if (f === 'huyin') { st.furnace.durability = Math.min(st.furnace.durability, 25); } // 护印挡一击：炉壁裂纹
      if (f === 'sect') { st.sect.founded = true; if (st.sect.tier < 1) { st.sect.tier = 1; st.sect.disciples = Math.max(st.sect.disciples, 30); } }
      if (f === 'sectTier2') { if (st.sect.tier < 2) { st.sect.tier = 2; st.sect.disciples = Math.max(st.sect.disciples, 150); } }
    }
  }
  function checkQuests(st) {
    let guard = 0;
    while (guard++ < 200) {
      const q = currentQuest(st);
      if (!q) break;
      if (!questDone(st, q)) break;
      if (q.type === 'item') consumeId(st, q.target, q.qty || 1, 'low');
      applyReward(st, q.reward); gainExp(st, q.exp);
      st.questIndex++;
      log(st, `【第${q.ch}章 · ${q.title}】${q.story}（修为 +${q.exp}${rewardText(q.reward) ? '；奖励：' + rewardText(q.reward) : ''}）`);
      const scIds = idx().storyByQuest[q.id];
      if (scIds) for (const sid of scIds) queueScene(st, sid);
      if (q.reward && q.reward.flags && q.reward.flags.indexOf('endingReady') >= 0) st.endingReady = true;
      autoEquipBest(st);
    }
    return currentQuest(st);
  }
  function unlockedLocations(st) { const ch = currentChapter(st); return D().world.locations.filter(l => Math.min.apply(null, l.chapters) <= ch + 1); }
  function moveTo(st, locId) {
    if (st.ended) return { ok: false, msg: '此生已终。' };
    if (st.pendingChoice) return { ok: false, msg: '有待抉择的事件：请先做出选择。' };
    const ok = unlockedLocations(st).some(l => l.id === locId);
    if (!ok) return { ok: false, msg: '此地尚未解锁（随主线章节开放）。' };
    st.loc = locId;
    log(st, `前往 ${location(locId).name}。`);
    checkQuests(st);
    return { ok: true, msg: '已到达 ' + location(locId).name };
  }
  function actSideQuest(st, sid) {
    const s = idx().side[sid];
    if (!s) return { ok: false, msg: '无此委托。' };
    if (st.sideDone[sid]) return { ok: false, msg: '已完成。' };
    if (countId(st, s.need[0]) < s.need[1]) return { ok: false, msg: '交付不足：需 ' + nameOf(s.need[0]) + '×' + s.need[1] };
    consumeId(st, s.need[0], s.need[1], 'low');
    st.stones += s.stones; st.sideDone[sid] = true;
    log(st, `【支线】${s.title}：交付 ${nameOf(s.need[0])}×${s.need[1]}，得 ${s.stones} 灵石。`);
    return { ok: true, msg: `完成委托：${s.title}，得 ${s.stones} 灵石。` };
  }
  function endingAvailable(st, id) {
    if (id !== 'gonglu') return true;
    return st.spirits.length >= 4 && ['苏青梧', '白阿离', '谢观澜', '桑禾'].every(c => st.companions.indexOf(c) >= 0);
  }
  function chooseEnding(st, id) {
    const I = idx();
    if (!st.endingReady) return { ok: false, msg: '尚未到终局（完成第 25 章后可选）。' };
    if (!I.endings[id]) return { ok: false, msg: '无此结局。' };
    if (!endingAvailable(st, id)) return { ok: false, msg: '共炉（真结局）需四灵归位且四位同伴个人线完成。' };
    st.ended = true; st.ending = id;
    const e = I.endings[id];
    log(st, `【${e.title}】${e.text}`);
    return { ok: true, msg: e.text, ending: e };
  }
  function newGamePlus(prev, opts) {
    opts = opts || {};
    let st;
    if (prev.mode === 'story') st = newGame({ mode: 'story' });
    else st = newGame({ mode: 'sandbox', name: prev.name, origin: opts.origin || prev.origin, rootGrade: opts.rootGrade || prev.rootGrade, capacity: opts.capacity || prev.capacity, physique: opts.physique || prev.physique });
    st.ngPlus = (prev.ngPlus || 0) + 1;
    st.stones += 300 + 200 * (st.ngPlus - 1);
    // 传承：前世最高心法与术法
    const mains = prev.techniques.filter(t => idx().techs[t] && idx().techs[t].kind === 'main').sort((a, b) => idx().techs[b].coef - idx().techs[a].coef);
    const arts = prev.techniques.filter(t => idx().techs[t] && idx().techs[t].kind === 'art').sort((a, b) => idx().techs[b].mult - idx().techs[a].mult);
    const inherit = [];
    if (mains[0] && mains[0] !== 'XG-02') inherit.push(mains[0]);
    if (arts[0] && arts[0] !== 'SF-01') inherit.push(arts[0]);
    for (const t of inherit) if (st.techniques.indexOf(t) < 0) st.techniques.push(t);
    autoEquipBest(st);
    addItem(st, 'DAN-001', 3, '极');
    log(st, `【传承】第 ${st.ngPlus} 周目：带着前世的 ${inherit.map(nameOf).join('、') || '一点余韵'} 与 ${st.stones} 灵石，重新入道。`);
    return st;
  }

  // ================= 战斗（确定性回合制：百炼炉四操作 + 灵符 + 负荷三档 + 丹毒三层） =================
  function enemyOf(id) { return idx().enemies[id]; }
  function pickBestHeal(st, S) {
    let best = null;
    for (const p of Object.values(idx().pills)) {
      if (p.type !== 'heal' || !(p.effect.healPct > 0) || countId(st, p.id) <= 0) continue;
      const lst = listId(st, p.id); const q = lst[lst.length - 1].quality;
      const eff = p.effect.healPct * qf(q) * (st.toxin >= 3 ? 0.5 : 1) * (1 + S.healPct);
      if (!best || eff > best.eff) best = { id: p.id, eff };
    }
    return best;
  }
  function bestFu(st) {
    let best = null;
    for (const id of ['FU-020', 'FU-019', 'FU-001']) if (countId(st, id) > 0) { const f = idx().fu[id]; if (!best || f.mult > best.mult) best = f; }
    return best;
  }
  function fightCore(st, e0) {
    const I = idx(); const S = stats(st);
    let hp = Math.max(1, Math.min(S.hpMax, st.hp == null ? S.hpMax : st.hp));
    let mp = Math.max(0, Math.min(S.mpMax, st.mp == null ? S.mpMax : st.mp));
    const maxHp = S.hpMax, maxMp = S.mpMax;
    let atkBuff = 1 + (st.buff && st.buff.atkNext ? st.buff.atkNext : 0);
    if (st.buff && st.buff.atkNext) st.buff.atkNext = 0;
    const hasShieldSkill = !!st.flags.shieldSkill || st.furnace.tier >= 1 || hasTech(st, 'XG-73');
    let enemyHp = e0.hp, poZhan = 0, poZhanState = 0, enemyTurn = 0, guard = false;
    let huo = 0, recorded = false, luUsed = false, shield = 0;
    let spiritUsed = false, reviveUsed = false, damageCutTurns = 0, dingshen = false, lastWasCharge = false;
    const lines = []; const ename = e0.name; let round = 0;
    // 队伍演出：男主 + 同行同伴（苏青梧/白阿离/桑禾/谢观澜），数值加成已计入 stats，这里只补战报画面感
    const partyNotes = [];
    if (st.companions.indexOf('苏青梧') >= 0) partyNotes.push('苏青梧·丹火掠阵');
    if (st.companions.indexOf('白阿离') >= 0) partyNotes.push('白阿离·机枢弩匣');
    if (st.companions.indexOf('桑禾') >= 0) partyNotes.push('桑禾·赤檀灵障');
    if (st.companions.indexOf('谢观澜') >= 0) partyNotes.push('谢观澜·观照识海');
    lines.push(partyNotes.length ? ('【队伍】' + st.name + ' + ' + partyNotes.join(' / ') + '，迎战 ' + ename + ' Lv' + (e0.lv || '?') + '。') : ('【队伍】' + st.name + ' 独自迎战 ' + ename + ' Lv' + (e0.lv || '?') + '。'));
    function strike(mult, elem, label) {
      const lingya = st.load / S.safeLoad >= 0.8;
      let O = S.atk * atkBuff * mult * (lingya ? 1.10 : 1.0) * (1 + (elem ? S.artPct : 0));
      const F = elem ? e0.lingDef : e0.def;
      let counter = 1.0;
      if (elem && e0.weak && elem === e0.weak) counter = 1.3;
      O *= counter;
      let dmg, cat, poAdd = 0;
      if (O < 0.8 * F) { dmg = O * 0.35; cat = '未破防'; }
      else if (O < 1.6 * F) { dmg = O - 0.5 * F; cat = '破防边缘'; if (counter > 1) poAdd++; }
      else { dmg = (O - 0.25 * F) * 1.15; cat = '击穿'; poAdd++; if (counter > 1) poAdd++; }
      if (poZhanState > 0) dmg *= 1.4;
      dmg = Math.max(1, Math.round(dmg));
      enemyHp -= dmg;
      lines.push(`第${round}回合 你${label}（${cat}${counter > 1 ? '·克制' : ''}），造成 ${dmg} 伤害${poZhanState > 0 ? '（破绽×1.4）' : ''}。`);
      if (poZhanState <= 0 && poAdd > 0) { poZhan += poAdd; if (poZhan >= e0.poZhan) { poZhan = 0; poZhanState = 2; lines.push(`破绽蓄满！${ename} 露出破绽：跳过下次行动，受伤 +40%。`); } }
      return enemyHp <= 0;
    }
    function usePillF(id) {
      const p = I.pills[id]; const lst = listId(st, id); const q = lst[0].quality;
      const over = p.tier > realmIdx(st) + 1; const weak = st.toxin >= 3;
      let m = qf(q); if (over) m *= 0.5; if (weak) m *= 0.5;
      const eff = p.effect || {};
      consumeId(st, id, 1, 'low');
      let msg = `服${p.name}（${q}品${over ? '·越阶负荷×2' : ''}${weak ? '·丹毒满3层减半' : ''}）`;
      if (eff.healPct) { const h = Math.round(maxHp * eff.healPct / 100 * m * (1 + S.healPct)); hp = Math.min(maxHp, hp + h); msg += ` 气血+${h}`; }
      if (eff.mpPct) { const mm = Math.round(maxMp * eff.mpPct / 100 * m); mp = Math.min(maxMp, mp + mm); msg += ` 灵力+${mm}`; }
      if (eff.toxinDown) { st.toxin = Math.max(0, r1(st.toxin - eff.toxinDown * m)); msg += ` 丹毒-${r1(eff.toxinDown * m)}`; }
      st.toxin = Math.min(3, r1(st.toxin + (QTOXIN[q] || 0.8)));
      st.load += Math.round((TIER_LOAD[p.tier] || 8) * (over ? 2 : 1));
      return msg;
    }
    while (round < 60) {
      round++;
      if (round === 1 && st.companions.length) {
        if (st.companions.indexOf('白阿离') >= 0) lines.push(`第1回合 白阿离机枢弩先声夺人，逼得${ename}身位一偏。`);
        if (st.companions.indexOf('苏青梧') >= 0) lines.push(`第1回合 苏青梧丹火贴着${ename}的护体灵光舔过，灼出一道焦痕。`);
        if (st.companions.indexOf('谢观澜') >= 0) lines.push(`第1回合 谢观澜在后方低声道：“左三步，灵防最薄。”你顺着他的声音看过去。`);
        if (st.companions.indexOf('桑禾') >= 0) lines.push('第1回合 桑禾的赤檀灵障在身后展开，一缕暖意沿着你掌心炉纹漫上来。');
      }
      const loadPct = st.load / S.safeLoad;
      if (loadPct >= 1.2) { lines.push('负荷超过 120%，爆体！你当场倒地。'); return { win: false, rounds: round, lines, hp: 0, mp, fainted: true }; }
      const lingya = loadPct >= 0.8, guozai = loadPct >= 1.0;
      const enemyActsNext = (poZhanState <= 0) && !dingshen;
      const chargeNext = enemyActsNext && e0.chargeEvery > 0 && ((enemyTurn + 1) % e0.chargeEvery === 0);
      let act;
      const bh = pickBestHeal(st, S);
      if (hp < 0.45 * maxHp && bh) act = { type: 'pill', id: bh.id };
      else if (!spiritUsed && hasSpirit(st, 'LT-11') && hp < 0.35 * maxHp) act = { type: 'spirit', id: 'LT-11' };
      else if (!spiritUsed && hasSpirit(st, 'LT-08') && hp < 0.5 * maxHp) act = { type: 'spirit', id: 'LT-08' };
      else if (!spiritUsed && hasSpirit(st, 'LT-10') && chargeNext) act = { type: 'spirit', id: 'LT-10' };
      else if (!spiritUsed && hasSpirit(st, 'LT-09') && round === 1) act = { type: 'spirit', id: 'LT-09' };
      else if (chargeNext && countId(st, 'FU-022') > 0) act = { type: 'fu-skip' };
      else if (chargeNext && hasShieldSkill && st.furnace.durability >= 40) act = { type: 'furnace-shield' };
      else if (chargeNext && countId(st, 'FU-010') > 0) act = { type: 'fu-shield' };
      else if (chargeNext) act = { type: 'guard' };
      else if ((bestArt(st) ? bestArt(st).mult : 0) < 1.55 && huo >= 3) act = { type: 'furnace-boom' };
      else if ((bestArt(st) ? bestArt(st).mult : 0) < 1.55 && huo >= 2 && recorded && !luUsed) act = { type: 'furnace-record' };
      else if ((bestArt(st) ? bestArt(st).mult : 0) < 1.55 && lastWasCharge && huo < 5) act = { type: 'furnace-jie' };
      else {
        const art = bestArt(st);
        const artCost = art ? Math.round(art.mpCost * (lingya ? 1.1 : 1)) : 0;
        if (art && mp >= artCost) act = { type: 'art', art, cost: artCost };
        else { const fu = bestFu(st); if (fu) act = { type: 'fu-dmg', fu }; else act = { type: 'attack' }; }
      }
      guard = false; let extraAttack = false;
      if (act.type === 'pill') { lines.push(`第${round}回合 你${usePillF(act.id)}。`); }
      else if (act.type === 'spirit') {
        spiritUsed = true;
        if (act.id === 'LT-08') { const h = Math.round(maxHp * 0.30 * (1 + S.healPct)); hp = Math.min(maxHp, hp + h); lines.push(`第${round}回合 赤檀·鹿鸣：气血+${h}。`); }
        else if (act.id === 'LT-10') { damageCutTurns = 3; lines.push(`第${round}回合 磐岳·镇山：3 回合减伤 40%。`); }
        else if (act.id === 'LT-11') { const h = Math.round(maxHp * 0.50 * (1 + S.healPct)); hp = Math.min(maxHp, hp + h); st.toxin = 0; lines.push(`第${round}回合 墟莲·净世：气血+${h}，丹毒清空。`); }
        else if (act.id === 'LT-09') { extraAttack = true; lines.push(`第${round}回合 浮光·潮生：立刻再行动一次。`); }
      }
      else if (act.type === 'guard') { guard = true; mp = Math.min(maxMp, mp + Math.round(0.10 * maxMp)); lines.push(`第${round}回合 你守御调息（受伤减半，回灵 10%）。`); }
      else if (act.type === 'furnace-shield') {
        const tierMult = st.furnace.tier >= 1 ? 5 : 3;
        const crack = st.furnace.durability < 50 ? 0.7 : 1.0;
        shield += Math.round(tierMult * S.zai * crack);
        st.furnace.durability = Math.max(0, st.furnace.durability - 12);
        lines.push(`第${round}回合 护印·炉天罩：三足为阵，炉盖为盾——护盾 ${Math.round(tierMult * S.zai * crack)}${crack < 1 ? '（炉壁裂纹 ×0.7）' : ''}，耐久 -12 → ${st.furnace.durability}。`);
      }
      else if (act.type === 'fu-skip') { consumeId(st, 'FU-022', 1, 'low'); dingshen = true; lines.push(`第${round}回合 你打出定身符：${ename} 被定在原地，跳过下次行动。`); }
      else if (act.type === 'fu-shield') { consumeId(st, 'FU-010', 1, 'low'); shield += Math.round(2 * S.zai * 0.5); lines.push(`第${round}回合 你打出金刚符：护盾 +${Math.round(2 * S.zai * 0.5)}。`); }
      else if (act.type === 'furnace-jie') { huo = Math.min(5, huo + 2); recorded = true; lastWasCharge = false; lines.push(`第${round}回合 你炉解残韵：炉火 +2（共 ${huo}），把「${ename}」的蓄力大招记入炉录。`); }
      else if (act.type === 'furnace-record') {
        huo = Math.min(5, huo - 2); luUsed = true;
        if (strike(3.0, null, '炉录·借招打招')) { lines.push(`${ename} 倒下了。`); return { win: true, rounds: round, lines, hp, mp }; }
      }
      else if (act.type === 'furnace-boom') {
        huo = Math.min(5, huo - 3);
        if (strike(3.4, null, '炉爆·逆序')) { lines.push(`${ename} 倒下了。`); return { win: true, rounds: round, lines, hp, mp }; }
      }
      else if (act.type === 'fu-dmg') {
        consumeId(st, act.fu.id, 1, 'low');
        if (strike(act.fu.mult, act.fu.element, `打出「${act.fu.name}」`)) { lines.push(`${ename} 倒下了。`); return { win: true, rounds: round, lines, hp, mp }; }
      }
      else if (act.type === 'art' || act.type === 'attack' || extraAttack) {
        const times = extraAttack ? 2 : 1;
        for (let k = 0; k < times; k++) {
          let dead;
          if (act.type === 'art') { mp -= act.cost; dead = strike(act.art.mult, act.art.element, '施放「' + act.art.name + '」'); }
          else { mp = Math.min(maxMp, mp + Math.round(0.08 * maxMp)); dead = strike(1.0, null, '普攻'); }
          if (dead) { lines.push(`${ename} 倒下了。`); return { win: true, rounds: round, lines, hp, mp }; }
        }
      }
      // ---- 敌方行动 ----
      if (dingshen) { lines.push(`${ename} 被定身，无法行动。`); dingshen = false; }
      else if (poZhanState > 0) { lines.push(`${ename} 处于破绽，跳过行动。`); poZhanState--; }
      else {
        enemyTurn++;
        const isCharge = e0.chargeEvery > 0 && (enemyTurn % e0.chargeEvery === 0);
        let eo = isCharge ? e0.A * e0.chargeMult : e0.atk;
        const F2 = isCharge ? S.lingDefN : S.def;
        let dE;
        if (eo < 0.8 * F2) dE = eo * 0.35; else if (eo < 1.6 * F2) dE = eo - 0.5 * F2; else dE = (eo - 0.25 * F2) * 1.15;
        if (guard) dE *= 0.5;
        if (damageCutTurns > 0) dE *= 0.6;
        dE = Math.max(1, Math.round(dE));
        if (shield > 0) { const ab = Math.min(shield, dE); shield -= ab; dE -= ab; lines.push(`护盾吸收 ${ab}。`); }
        hp -= dE; lastWasCharge = isCharge;
        lines.push(`第${round}回合 ${ename} ${isCharge ? '蓄力大招' : '攻击'}，造成 ${dE} 伤害${guard ? '（守御减半）' : ''}。`);
        if (damageCutTurns > 0) damageCutTurns--;
        if (guozai) { const loss = Math.max(1, Math.round(maxHp * 0.05)); hp -= loss; lines.push(`负荷过载：气血 −${loss}（5% 上限）。`); }
        if (hp <= 0) {
          if (countId(st, 'DAN-066') > 0 && !reviveUsed) { consumeId(st, 'DAN-066', 1, 'low'); reviveUsed = true; hp = Math.round(0.5 * maxHp); lines.push('九转还魂丹护住一缕生息！'); }
          else if (hasSpirit(st, 'LT-11') && !spiritUsed) { spiritUsed = true; hp = Math.round(0.5 * maxHp); lines.push('墟莲·净世：本场首次倒地者以生机复苏！'); }
          else { lines.push(`你倒下了……（${ename} 太强，先疗伤/备战再来）`); return { win: false, rounds: round, lines, hp: 0, mp }; }
        }
      }
    }
    lines.push('久战不决，你退出了战斗。');
    return { win: false, rounds: round, lines, hp, mp };
  }
  function autoFight(st, idOrEnemy) {
    const e0 = typeof idOrEnemy === 'string' ? idx().enemies[idOrEnemy] : idOrEnemy;
    if (!e0) return { ok: false, msg: '未知敌人 ' + idOrEnemy };
    const res = fightCore(st, e0);
    const S = stats(st);
    st.hp = res.win ? Math.max(1, Math.min(S.hpMax, Math.round(res.hp))) : 1;
    st.mp = Math.max(0, Math.min(S.mpMax, Math.round(res.mp)));
    st.stats.fights++;
    const lines = res.lines; let expGain = 0, stoneGain = 0;
    if (res.win) {
      st.stats.wins++;
      const dropBonus = 1 + (bonuses(st).stonesDropPct || 0) + (location(st).plane === 'guixu' ? 0.5 : 0);
      expGain = e0.exp || 0; stoneGain = Math.round((e0.stones || 0) * dropBonus);
      if (expGain) gainExp(st, expGain);
      if (stoneGain) st.stones += stoneGain;
      if (expGain || stoneGain) lines.push(`胜利！修为 +${expGain}，灵石 +${stoneGain}。`);
      if (e0.kind === 'normal' || e0.kind === 'elite') st.kills[e0.id] = (st.kills[e0.id] || 0) + 1;
      if (e0.kind === 'boss' || e0.kind === 'hidden') st.bossKilled[e0.id] = true;
      if (expGain || stoneGain) log(st, `【战斗】击败 ${e0.name}（${res.rounds} 回合），修为 +${expGain}，灵石 +${stoneGain}。`);
    } else {
      st.injury = Math.max(st.injury, 2);
      log(st, `【战斗】不敌 ${e0.name}（${res.rounds} 回合）：倒地，中伤 20 天（不永久死亡）。`);
    }
    checkQuests(st);
    return { ok: true, win: !!res.win, rounds: res.rounds, lines, exp: expGain, stones: stoneGain, fainted: !!res.fainted };
  }
  // 守城 / 守山：三路×三波（本作以连续 3 波波次战模拟，波间灵脉回灵）
  function runWaves(st, baseEnemy, label) {
    const sg = idx().sect.siege; const lines = [];
    const S = stats(st);
    let hp = Math.max(1, st.hp == null ? S.hpMax : st.hp), mp = st.mp == null ? S.mpMax : st.mp;
    let allWin = true, totalRounds = 0, wavesDone = 0;
    for (let w = 0; w < sg.waves.length; w++) {
      wavesDone++;
      const e = JSON.parse(JSON.stringify(baseEnemy));
      e.hp = Math.round(baseEnemy.hp * sg.waves[w]); e.name = baseEnemy.name + '·第' + (w + 1) + '波'; e.kind = 'wave'; e.exp = 0; e.stones = 0; e.id = baseEnemy.id + '-w' + (w + 1);
      st.hp = hp; st.mp = mp;
      const r = fightCore(st, e);
      lines.push('==== ' + e.name + '（' + r.rounds + ' 回合）====');
      for (const l of r.lines) lines.push(l);
      totalRounds += r.rounds; st.stats.fights++;
      if (!r.win) { allWin = false; break; }
      st.stats.wins++;
      hp = Math.min(S.hpMax, Math.round(r.hp + S.hpMax * sg.waveRest.hpPct / 100));
      mp = Math.min(S.mpMax, Math.round(r.mp + S.mpMax * sg.waveRest.mpPct / 100));
      if (w < sg.waves.length - 1) lines.push(`灵脉回灵：气血 +${sg.waveRest.hpPct}%、灵力 +${sg.waveRest.mpPct}%。`);
    }
    st.stats.sieges = (st.stats.sieges || 0) + 1;
    if (allWin) { st.hp = hp; st.mp = mp; lines.push(`【${label}】守满 ${sg.waves.length} 波，阵眼未失，大胜！`); log(st, `【${label}】三波击退，守城成功。`); }
    else { st.hp = 1; st.mp = 0; st.injury = Math.max(st.injury, 2); lines.push(`【${label}】阵眼失守……先疗伤、备药、再来。（不毁档）`); log(st, `【${label}】失败：阵眼失守，中伤 20 天。`); }
    return { ok: true, win: allWin, rounds: totalRounds, lines, exp: 0, stones: 0 };
  }
  function actSiege(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    const q = currentQuest(st);
    if (!q || q.type !== 'fight' || q.target !== 'e-shoucheng') return { ok: false, msg: '当前没有守城战任务。' };
    if (st.loc !== q.loc) return { ok: false, msg: '需前往：' + location(q.loc).name };
    if (st.injury > 1 || st.hp < stats(st).hpMax * 0.5) return { ok: false, msg: '先休整满状态再来守城。' };
    const r = runWaves(st, enemyOf('e-shoucheng'), '灵都码头守城战');
    if (r.win) { st.kills['e-shoucheng'] = (st.kills['e-shoucheng'] || 0) + 1; gainExp(st, 1800); st.stones += 600; r.lines.push('守城奖励：修为 +1800，灵石 +600。'); }
    spendAP(st, 1); checkQuests(st);
    return Object.assign({ ok: true, enemy: 'e-shoucheng' }, r);
  }
  function actFight(st, enemyId) {
    if (st.ended) return { ok: false, msg: '此生已终。' };
    if (st.pendingChoice) return { ok: false, msg: '有待抉择的事件：请先做出选择。' };
    if (!isUnlocked(st, 'explore')) return { ok: false, msg: unlockHint(st, 'explore') };
    if (enemyId === 'e-shoucheng') { const q0 = currentQuest(st); if (q0 && q0.type === 'fight' && q0.target === 'e-shoucheng') return actSiege(st); }
    const loc = location(st);
    const pool = (loc.enemies || []).concat(loc.elite ? [loc.elite] : []);
    if (pool.indexOf(enemyId) < 0) return { ok: false, msg: '此敌人不在此地。' };
    if (st.injury > 1) return { ok: false, msg: '伤势未愈（剩 ' + (st.injury * 10) + ' 天），先休整。' };
    if (st.hp < stats(st).hpMax * 0.35) return { ok: false, msg: '气血过低，先休整再历练。' };
    const res = autoFight(st, enemyId);
    if (res.win && loc.herbs && loc.herbs.length) { const hid = loc.herbs[(st.totalXun + 1) % loc.herbs.length]; addItem(st, hid, 1, '中'); res.lines.push(`顺手采到 ${nameOf(hid)} ×1。`); }
    spendAP(st, 1); checkQuests(st);
    return Object.assign({ ok: true, enemy: enemyId }, res);
  }
  function actExplore(st) {
    if (st.ended) return { ok: false, msg: '此生已终。' };
    if (st.pendingChoice) return { ok: false, msg: '有待抉择的事件：请先做出选择。' };
    if (!isUnlocked(st, 'explore')) return { ok: false, msg: unlockHint(st, 'explore') };
    const loc = location(st);
    if (!loc.enemies || !loc.enemies.length) return { ok: false, msg: '此处没有可历练的敌人。' };
    return actFight(st, loc.enemies[st.totalXun % loc.enemies.length]);
  }
  function actBoss(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!isUnlocked(st, 'explore')) return { ok: false, msg: unlockHint(st, 'explore') };
    const q = currentQuest(st);
    if (!q || q.type !== 'boss') return { ok: false, msg: '当前没有要打的 Boss。' };
    if (st.loc !== q.loc) return { ok: false, msg: '需前往：' + location(q.loc).name };
    if (q.lvReq && st.lv < q.lvReq) return { ok: false, msg: `境界不足：建议 Lv${q.lvReq}（当前 Lv${st.lv}）。` };
    if (st.injury > 1) return { ok: false, msg: '伤势未愈，先休整。' };
    if (st.hp < stats(st).hpMax * 0.5) return { ok: false, msg: '气血不足一半，先休整。' };
    const res = autoFight(st, q.target);
    spendAP(st, 2); checkQuests(st);
    return Object.assign({ ok: true, enemy: q.target }, res);
  }
  function actHiddenBoss(st) {
    const b = blocked(st); if (b) return { ok: false, msg: b };
    if (!isUnlocked(st, 'explore')) return { ok: false, msg: unlockHint(st, 'explore') };
    const loc = location(st); const hb = loc.hiddenBoss;
    if (!hb) return { ok: false, msg: '此处没有隐藏 Boss。' };
    if (st.bossKilled[hb.id]) return { ok: false, msg: '隐藏 Boss 已击败。' };
    if (st.lv < hb.lv) return { ok: false, msg: `需要 Lv${hb.lv} 才敢挑战（隐藏：${hb.name}）。` };
    if (st.injury > 1 || st.hp < stats(st).hpMax * 0.5) return { ok: false, msg: '先休整满状态再来。' };
    const res = autoFight(st, hb.id);
    if (res.win && hb.drop && st.flames.indexOf(hb.drop) < 0) { st.flames.push(hb.drop); res.lines.push(`隐藏机缘：获得 ${nameOf(hb.drop)}（${hb.drop}）！`); log(st, `【隐藏】击败 ${hb.name}，获得 ${nameOf(hb.drop)}。`); }
    spendAP(st, 2); checkQuests(st);
    return Object.assign({ ok: true, enemy: hb.id }, res);
  }

  // ================= 自动通关（测试/演示） =================
  function sellSurplus(st) {
    const keep = { 'CAO-001': 6, 'CAO-002': 6, 'CAO-003': 5, 'CAO-009': 4, 'CAO-014': 3, 'CAO-017': 3, 'CAO-018': 3, 'CAO-025': 2, 'CAO-041': 2, 'CAO-049': 2, 'CAO-057': 2, 'CAO-075': 3 };
    let sold = false;
    for (const id of Object.keys(idx().herbs)) {
      if (st.stones >= 30) break;
      const keepN = keep[id] == null ? 1 : keep[id];
      while (countId(st, id) > keepN && st.stones < 30) { const r = sell(st, 'herb', id); if (!r.ok) break; sold = true; }
    }
    return sold;
  }
  function autoGrind(st) {
    if (isUnlocked(st, 'cult')) return actCultivate(st);
    const loc = location(st);
    if (loc.herbs && loc.herbs.length) return actGather(st);
    return actRest(st);
  }
  function ensureHeal(st, target) {
    target = target || 3;
    if (countId(st, 'DAN-001') >= target) return false;
    const r = idx().recipes['r-huichun'];
    if (canCraft(st, 'r-huichun').ok) { actAlchemy(st, 'r-huichun'); return true; }
    if (isUnlocked(st, 'alchemy')) {
      for (const ing of r.ingredients) {
        if (countId(st, ing[0]) < ing[1]) {
          const loc = location(st);
          if (loc.herbs.indexOf(ing[0]) >= 0) { actGather(st); return true; }
          const pr = priceBuy(st, 'herb', ing[0], '中');
          if (pr != null && st.stones >= pr + alchemyStoneCost(st, r)) { if (buy(st, 'herb', ing[0]).ok) return true; }
        }
      }
    }
    if (isUnlocked(st, 'market') && st.stones >= 10) { const b = buy(st, 'pill', 'DAN-001', '中'); if (b.ok) return true; }
    if (isUnlocked(st, 'market')) return sellSurplus(st);
    return false;
  }
  function autoPlay(st, opts) {
    opts = opts || {}; const maxSteps = opts.maxSteps || 8000; let steps = 0; const trace = [];
    skipScenes(st);
    while (!st.ended && steps < maxSteps) {
      steps++;
      checkQuests(st);
      if (st.sceneQueue && st.sceneQueue.length) skipScenes(st);
      if (st.pendingChoice) { const n = st.pendingChoice.options.length; resolveChoice(st, (st.questIndex + st.totalXun) % n); continue; }
      if (st.endingReady) { const r = chooseEnding(st, opts.ending || 'gonglu'); trace.push(r.msg.slice(0, 40)); break; }
      const q = currentQuest(st); if (!q) break;
      if (q.loc && st.loc !== q.loc) { moveTo(st, q.loc); continue; }
      let needLv = 0;
      if (q.lvReq) needLv = Math.max(needLv, q.lvReq);
      if (q.type === 'fight' || q.type === 'boss') needLv = Math.max(needLv, enemyOf(q.target).lv);
      if (q.type === 'trial') needLv = Math.max(needLv, q.target);
      if (st.lv < needLv) {
        if (st.injury > 0 || st.hp < stats(st).hpMax * 0.5) { actRest(st); continue; }
        const info = trialInfo(st);
        if (info && info.ready) { const r = breakthrough(st); trace.push(r.msg); checkQuests(st); continue; }
        autoGrind(st); continue;
      }
      if (q.type === 'go') { if (q.lvReq && st.lv < q.lvReq) { autoGrind(st); continue; } if (!questDone(st, q)) { if (st.injury > 0) actRest(st); else autoGrind(st); } continue; }
      if (q.type === 'item') {
        if (questDone(st, q)) continue;
        const recipe = Object.values(idx().recipes).find(r => r.pillId === q.target);
        if (recipe) {
          const c = canCraft(st, recipe.id);
          if (c.ok) { actAlchemy(st, recipe.id); continue; }
          let bought = false;
          for (const ing of recipe.ingredients) {
            if (countId(st, ing[0]) < ing[1]) {
              const pr = priceBuy(st, 'herb', ing[0], '中');
              if (pr != null && st.stones >= pr) { buy(st, 'herb', ing[0]); bought = true; break; }
              const loc = location(st); if (loc.herbs.indexOf(ing[0]) >= 0) { actGather(st); bought = true; break; }
            }
          }
          if (!bought) actExplore(st);
          continue;
        }
        const pr = priceBuy(st, 'pill', q.target, '中');
        if (pr != null && st.stones >= pr) { buy(st, 'pill', q.target); continue; }
        actExplore(st); continue;
      }
      if (q.type === 'trial') { autoGrind(st); continue; }
      if (q.type === 'fight') {
        if (q.target === 'e-shoucheng') {
          if (st.injury > 0 || st.hp < stats(st).hpMax * 0.99) { actRest(st); continue; }
          if (ensureHeal(st, 4)) continue;
          const res = actSiege(st); trace.push('守城战: ' + (res.win ? '胜' : '败')); continue;
        }
        if (st.injury > 0 || st.hp < stats(st).hpMax * 0.6) { actRest(st); continue; }
        if (ensureHeal(st, 2)) continue;
        const res = actFight(st, q.target); trace.push(`Fight ${q.target}: ${res.win ? '胜' : '败'}（${res.rounds}回合）`); continue;
      }
      if (q.type === 'boss') {
        if (st.injury > 0 || st.hp < stats(st).hpMax * 0.99) { actRest(st); continue; }
        if (ensureHeal(st, 3)) continue;
        const res = actBoss(st); trace.push(`Boss ${q.target}: ${res.win ? '胜' : '败'}（${res.rounds}回合）`); continue;
      }
      autoGrind(st);
    }
    return { steps, ended: st.ended, ending: st.ending, questIndex: st.questIndex, lv: st.lv, xun: st.totalXun, trace };
  }

  // ================= 导出 =================
  const Sim = {
    D, idx, newGame, newGamePlus, stats, sixOf, wuValue, bonuses, ageBand, cultivationRate, rootEffOf, realmIdx,
    seasonIdx, seasonName, yearOf, tideIdx, tideName, envOf,
    gainExp, breakthrough, trialInfo, isNextTrial, realmOfLv, lvlOf,
    addItem, countId, listId, consumeId, nameOf, hasTech, hasSpirit, rewardText,
    actCultivate, actQuench, actGather, actFarm, actAlchemy, canCraft, alchemyStoneCost, actWarmFurnace, actRest, usePill,
    canFuCraft, actFuCraft, useTalisman, canCook, actCook, useFood,
    facLv, abodeSite, abodeSupply, abodePreview, actUpgrade, setCrop, actAbode, actPurge, actWeitan,
    sectRank, actSectRun, actSectRecruit, actSectTask, actSectExchange, actSectTournament, actSectDefend,
    canMarket, marketList, priceBuy, buy, sell, equip, autoEquipBest, bestArt,
    fightCore, autoFight, runWaves, actExplore, actFight, actSiege, actBoss, actHiddenBoss,
    questDone, checkQuests, currentQuest, currentChapter, unlockedLocations, moveTo, actSideQuest,
    endingAvailable, chooseEnding, autoPlay, enemyOf, location, lvl, A,
    advanceXun, applyEvent, applyEffect, checkAdventure, resolveChoice, blocked, effectText, apOf, spendAP, endXun, isUnlocked, unlockHint, UNLOCKS,
    furnaceTierName, sealsOf, lujieYield, actLujie, canForge, actForge, gardenOf, gardenCropDef, ashCount, actPlant, actAsh, actHarvest,
    queueScene, nextScene, finishScene, skipScenes, migrate, skipXun,
    QCOEF, QTOXIN, QBREAK, TRIAL_LVS, REALM_ORDER
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Sim;
  global.Sim = Sim;
})(typeof globalThis !== 'undefined' ? globalThis : this);

