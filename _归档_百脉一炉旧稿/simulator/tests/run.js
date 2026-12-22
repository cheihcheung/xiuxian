// 自动测试：数据完整性 / 自动通关（剧本+沙盒）/ 机制与守恒断言
// 用法：node simulator/tests/run.js
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const Sim = require(path.join(ROOT, 'engine', 'engine.js'));
const rd = n => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', n + '.json'), 'utf8'));
function unlockAll(st) { ['cult', 'explore', 'quench', 'alchemy', 'fu', 'farm', 'abode', 'market', 'tech', 'furnace', 'lujie', 'plant', 'forge'].forEach(k => { st.flags['u_' + k] = true; }); return st; }

let pass = 0, fail = 0; const fails = [];
function ok(cond, name, detail) { if (cond) { pass++; console.log('  PASS ' + name); } else { fail++; fails.push(name + (detail ? ' :: ' + detail : '')); console.log('  FAIL ' + name + (detail ? ' :: ' + detail : '')); } }
function section(t) { console.log('\n== ' + t + ' =='); }

// ---------- 1. 数据完整性 ----------
section('1. 数据完整性');
const comp = rd('compendium'), R = rd('realms'), W = rd('world'), O = rd('origins');
const H = rd('items_herbs'), P = rd('items_pills'), RC = rd('items_recipes'), T = rd('items_techniques');
const TR = rd('items_treasures'), FL = rd('items_flames'), PE = rd('items_pets'), EN = rd('enemies');
const QU = rd('quests'), EV = rd('events'), ED = rd('endings');

ok(comp.total === 731 && comp.items.length === 731, '图鉴 731 条入库', String(comp.total));
ok(R.levels.length === 90 && R.levels[89].lv === 90 && R.levels[89].expNext === null && R.levels[0].realmName === '炼气', 'realms：90 级（九境 × 每境 10 级，炼气起）、Lv90 无下一级');
ok(R.totalE === 3912016 && R.realms.filter(r => r.lvFrom > 0).every(r => r.lvTo - r.lvFrom + 1 === 10), 'realms：总修为 3,912,016；九个境界每境恰好 10 级', String(R.totalE));
let mono = true; for (let i = 1; i < R.levels.length; i++) if (R.levels[i].A <= R.levels[i - 1].A || (R.levels[i - 1].expNext || 0) >= (R.levels[i].expNext || 1e18)) mono = false;
ok(mono, 'realms：A(L)/E(L) 单调递增');
ok(R.realms.filter(r => r.trial).length === 9 && R.realms.filter(r => r.trial && r.trial.requireItem).length === 8, 'realms：9 个境界、8 个需破境物的道试');
ok(Object.values(R.capacity).join() === '0.8,1,1.3,1.6', 'realms：容量系数 0.8/1.0/1.3/1.6');

const herbIds = new Set(H.herbs.map(h => h.id));
const pillIds = new Set(P.pills.map(p => p.id));
const techIds = new Set(T.techniques.map(t => t.id));
const trIds = new Set(TR.treasures.map(t => t.id));
const flIds = new Set(FL.flames.map(f => f.id));
const petIds = new Set(PE.pets.map(p => p.id).concat(PE.spirits.map(s => s.id)));
const enIds = new Set(EN.enemies.map(e => e.id));
const locIds = new Set(W.locations.map(l => l.id));
ok(W.planes.length === 5 && W.locations.length === 22, 'world：五界域 22 地点', W.planes.length + '/' + W.locations.length);
let e1 = [];
for (const l of W.locations) {
  for (const h of l.herbs) if (!herbIds.has(h)) e1.push(l.id + ' herb ' + h);
  for (const x of (l.enemies || [])) if (!enIds.has(x)) e1.push(l.id + ' enemy ' + x);
  if (l.boss && !enIds.has(l.boss)) e1.push(l.id + ' boss ' + l.boss);
  if (l.elite && !enIds.has(l.elite)) e1.push(l.id + ' elite ' + l.elite);
  if (l.hiddenBoss && !enIds.has(l.hiddenBoss.id)) e1.push(l.id + ' hidden ' + l.hiddenBoss.id);
}
ok(e1.length === 0, 'world：草药/敌人/Boss 引用全部存在', e1.slice(0, 3).join('; '));
ok(O.origins.length === 10 && O.rootGrades.length === 7 && O.physiques.length === 8, 'origins：10 出身 / 7 灵根 / 8 体质');
ok(!!O.rootGrades.find(g => g.id === O.canon.root.gradeId) && O.rootGrades.filter(g => g.weight > 0).reduce((a, g) => a + g.weight, 0) === 100, 'origins：灵根权重合计 100、正典灵根合法');

let e2 = [];
for (const r of RC.recipes) {
  if (!pillIds.has(r.pillId)) e2.push(r.id + ' pill ' + r.pillId);
  for (const ing of r.ingredients) if (!herbIds.has(ing[0])) e2.push(r.id + ' ing ' + ing[0]);
}
for (const q of QU.quests) {
  if (q.loc && !locIds.has(q.loc)) e2.push(q.id + ' loc ' + q.loc);
  if ((q.type === 'boss' || q.type === 'fight') && !enIds.has(q.target)) e2.push(q.id + ' target ' + q.target);
  const rw = q.reward || {};
  for (const k of ['pets', 'flames', 'spirits', 'techniques']) for (const id of (rw[k] || [])) if (!(k === 'pets' ? petIds : k === 'flames' ? flIds : k === 'techniques' ? techIds : petIds).has(id)) e2.push(q.id + ' reward ' + k + ' ' + id);
  if (rw.treasure && !trIds.has(rw.treasure)) e2.push(q.id + ' treasure ' + rw.treasure);
  for (const it of (rw.items || [])) if (!herbIds.has(it[0]) && !pillIds.has(it[0])) e2.push(q.id + ' item ' + it[0]);
  if (q.type === 'item' && !pillIds.has(q.target)) e2.push(q.id + ' itemTarget ' + q.target);
}
for (const s of QU.sideQuests) if (!herbIds.has(s.need[0]) && !pillIds.has(s.need[0])) e2.push(s.id + ' need');
for (const ev of EV.events) for (const it of ((ev.effect || {}).items || [])) if (!herbIds.has(it[0])) e2.push(ev.id + ' item ' + it[0]);
ok(e2.length === 0, 'quests/recipes/events：全部 id 引用合法', e2.slice(0, 4).join('; '));
ok(QU.quests.length === 69 && QU.chapters.length === 25 && QU.totalExp === 3912016 && QU.totalNeed === R.totalE, 'quests：69 主线 / 25 章 / 经验 3,912,016 与境界表对齐', QU.quests.length + '/' + QU.totalExp);
ok(new Set(QU.quests.map(q => q.id)).size === QU.quests.length && QU.quests.every((q, i) => i === 0 || q.ch >= QU.quests[i - 1].ch), 'quests：id 唯一、章节顺序递增');
const trialQ = QU.quests.filter(q => q.type === 'trial').map(q => q.target);
ok(JSON.stringify(trialQ) === JSON.stringify([11, 21, 31, 41, 51, 61, 71, 81]), 'quests：8 个道试任务节点（Lv11/21/31/41/51/61/71/81）与境界表一致', JSON.stringify(trialQ));
ok(EN.enemies.length === 39 && EN.enemies.filter(e => e.kind === 'boss').length === 16 && EN.enemies.filter(e => e.kind === 'hidden').length === 3, 'enemies：39 个敌人（16 Boss + 3 隐藏）');
ok(EV.events.length === 32 && ['small', 'opportunity', 'friction', 'risk'].every(t => EV.events.filter(e => e.tier === t).length === 8), 'events：32 条（四档各 8）');
ok(ED.endings.length === 3 && ['xudeng', 'duanti', 'gonglu'].every(id => ED.endings.some(e => e.id === id)), 'endings：三结局齐备');
// v2 数据（洞府/灵符/宗门/灵食/奇遇/抉择）
{
  const AB = rd('abode'), FU = rd('fu'), SE = rd('sect'), FD = rd('foods'), AD = rd('adventures'), CE = rd('events_choice');
  let e3 = [];
  ok(AB.facilities.length >= 7 && AB.crops.length >= 4 && !!AB.roles['谢观澜'], 'abode：7+ 设施 / 作物 / 四同伴岗位');
  ok(FU.talismans.length === 6 && FU.materials.length === 2 && FU.recipes.length === 6, 'fu：6 灵符 / 2 符材 / 6 符方');
  for (const r of FU.recipes) { for (const ing of r.ingredients) if (!FU.materials.some(m => m.id === ing[0])) e3.push('fu ing ' + ing[0]); if (!FU.talismans.some(t => t.id === r.fuId)) e3.push('fu out ' + r.fuId); }
  ok(SE.ranks.length >= 4 && SE.exchange.length >= 3 && SE.siege.waves.length === 3, 'sect：4 阶位 / 炉勋兑换 / 三波守城');
  for (const f of FD.foods) for (const m of f.materials) if (!herbIds.has(m[0])) e3.push('food mat ' + m[0]);
  ok(FD.foods.length === 4, 'foods：4 灵食（材料均合法）');
  let adErr = 0; for (const a of AD.adventures) { for (const it of ((a.effect || {}).items || [])) if (!herbIds.has(it[0]) && !pillIds.has(it[0])) adErr++; if (a.effect && a.effect.treasure && !trIds.has(a.effect.treasure)) adErr++; }
  ok(AD.adventures.length === 12 && adErr === 0, 'adventures：12 条奇遇，引用合法');
  let ceErr = 0; for (const c of CE.events) { if (!c.options || c.options.length < 2) ceErr++; for (const o of c.options) for (const it of ((o.effect || {}).items || [])) if (!herbIds.has(it[0])) ceErr++; }
  ok(CE.events.length === 10 && ceErr === 0, 'events_choice：10 条抉择事件（选项/引用合法）');
  ok(e3.length === 0, 'v2 数据：引用 0 错误', e3.slice(0, 3).join('; '));
}
// v7 数据（百炼炉八印/炉铸炼器/剧情对话）
{
  const FUR = rd('furnace'), FG = rd('items_forge'), ST = rd('story');
  let e7 = [];
  ok(FUR.tiers.length === 4 && FUR.seals.length === 8 && FUR.seals.map(s => s.id).join(',') === 'dan,tian,hu,lu,jie,lu2,zhen,gui', 'furnace：4 炉阶 / 八印（丹田护录解庐镇归）');
  for (const c of FUR.garden.crops) if (!herbIds.has(c.id) || !(c.grow > 0) || !(c.yield > 0)) e7.push('crop ' + c.id);
  for (const a of FUR.garden.ashKinds) if (!herbIds.has(a)) e7.push('ash ' + a);
  ok(e7.length === 0 && FUR.garden.plots === 2, 'furnace：药圃 2 垄、作物/灰种引用合法', e7.slice(0, 3).join('; '));
  let e8 = []; const ftr = new Set();
  for (const r of FG.recipes) { if (!trIds.has(r.treasureId)) e8.push('trea ' + r.treasureId); if (ftr.has(r.treasureId)) e8.push('dup ' + r.treasureId); ftr.add(r.treasureId); for (const m of (r.materials || [])) if (!herbIds.has(m[0])) e8.push('mat ' + m[0]); if (!(r.sy > 0) || r.stones < 0) e8.push('cost ' + r.id); }
  ok(FG.recipes.length >= 10 && e8.length === 0, 'items_forge：' + FG.recipes.length + ' 条炉铸配方，灵宝/灵草引用合法', e8.slice(0, 3).join('; '));
  const qids = new Set(QU.quests.map(q => q.id));
  let e9 = []; const chCov = {};
  for (const sc of ST.scenes) {
    const tr = sc.trigger || {};
    if (tr.on === 'quest') { if (!qids.has(tr.q)) e9.push(sc.id + ' q ' + tr.q); chCov[sc.chapter] = (chCov[sc.chapter] || 0) + 1; }
    if (!sc.lines || !sc.lines.length) e9.push(sc.id + ' lines');
    for (const l of (sc.lines || [])) if (!l.t || (l.w && l.w !== 'narr' && !ST.chars[l.w])) e9.push(sc.id + ' speaker ' + l.w);
  }
  ok(e9.length === 0 && ST.scenes.length >= 50, 'story：' + ST.scenes.length + ' 段剧情 / ' + ST.scenes.reduce((a, s) => a + s.lines.length, 0) + ' 句，触发/说话人均合法', e9.slice(0, 3).join('; '));
  ok([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25].every(c => chCov[c] > 0), 'story：25 章每章至少 1 段剧情演出');
  ok(ST.scenes.some(s => s.id === 'open') && ST.scenes.some(s => s.id === 'open-sandbox') && ST.scenes.some(s => s.id === 'c1-furnace'), 'story：正典/沙盒序章 + 小破炉获得剧情齐备');
  const q12 = QU.quests.find(q => q.id === 'q-1-2'), q31 = QU.quests.find(q => q.id === 'q-3-1');
  ok(['u_furnace', 'u_lujie', 'u_plant'].every(f => q12.reward.flags.includes(f)) && q12.reward.sy > 0 && q31.reward.flags.includes('u_forge'), 'quests：q-1-2 得百炼炉/炉解/药圃/源质，q-3-1 开炉铸炼器');
}

// ---------- 2. 自动通关 ----------
section('2. 自动通关（剧本 + 沙盒）');
function runAuto(opts, label) {
  const st = Sim.newGame(opts);
  const r = Sim.autoPlay(st, { ending: 'gonglu', maxSteps: 6000 });
  ok(r.ended && r.ending === 'gonglu' && st.questIndex === QU.quests.length && st.lv === 90, label + '：自动通关 → Lv90·共炉', `steps=${r.steps} lv=${st.lv} q=${st.questIndex} ending=${r.ending}`);
  ok(st.companions.length === 4 && st.spirits.length === 4 && st.furnace.tier === 3, label + '：四同伴/四灵/天炉·归元齐备', `${st.companions.length}/${st.spirits.length}/${st.furnace.tier}`);
  ok(st.age < st.lifespan, label + '：通关年龄 < 寿元', st.age + '/' + st.lifespan);
  ok(st.stats.fights >= 12 && st.stats.fights < 200, label + '：战斗次数合理（不逼刷）', 'fights=' + st.stats.fights + ' wins=' + st.stats.wins);
  ok(!st.log.some(x => /undefined|NaN/.test(x.text)), label + '：日志无 undefined/NaN');
  return { st, r };
}
const story = runAuto({ mode: 'story' }, '正典沈渡');
const sand1 = runAuto({ mode: 'sandbox', rootGrade: 'bo', capacity: '中', origin: 'yaonong', physique: 'houti', name: '阿禾' }, '沙盒·驳脉');
const sand2 = runAuto({ mode: 'sandbox', rootGrade: 'shang', capacity: '大', origin: 'dantu', physique: 'kuotang', name: '青岚' }, '沙盒·纯脉');

// 三结局可选性
{
  const st = Sim.newGame({ mode: 'story' });
  Sim.autoPlay(st, { ending: 'xudeng' });
  ok(st.ended && st.ending === 'xudeng', '结局：续灯可选');
  const st2 = Sim.newGame({ mode: 'story' });
  Sim.autoPlay(st2, { ending: 'duanti' });
  ok(st2.ended && st2.ending === 'duanti', '结局：断梯可选');
}
// 共炉条件校验：删掉一灵后不可选共炉
{
  const st = Sim.newGame({ mode: 'story' });
  Sim.autoPlay(st, { ending: 'gonglu' });
  const st3 = JSON.parse(JSON.stringify(st)); st3.ended = false; st3.ending = null; st3.spirits = st3.spirits.slice(0, 3);
  const r = Sim.chooseEnding(st3, 'gonglu');
  ok(!r.ok, '结局：缺一灵时共炉被拒');
}

// ---------- 3. 机制与守恒断言 ----------
section('3. 机制与守恒断言');
// 3.1 修速与容量上限
{
  const st = Sim.newGame({ mode: 'sandbox', rootGrade: 'tian', capacity: '海', origin: 'dantu', physique: '', name: 'TT' });
  st.loc = 'loc-danxiacheng'; // density 1.0 + farm 0.15
  const rate = Sim.cultivationRate(st);
  ok(rate <= 60 * 1.6 + 1e-9, '修速：不超过 容量上限 60×1.6=96', rate.toFixed(1));
  const st2 = Sim.newGame({ mode: 'story' });
  const r2 = Sim.cultivationRate(st2);
  ok(r2 > 0 && r2 < 60, '修速：沈渡青芜坞 Lv1 处于 (0,60)', r2.toFixed(1));
}
// 3.2 经验/突破闸门
{
  const st = Sim.newGame({ mode: 'sandbox', rootGrade: 'zhong', capacity: '中', origin: 'zahuohuo'.slice(0, 5) === 'zahuo' ? 'zahuo' : 'zahuo', physique: '', name: 'EXP' });
  Sim.gainExp(st, 999999);
  ok(st.lv === 10 && st.exp === Sim.lvl(st).expNext, '闸门：无道试时修为停在 Lv10（炼气圆满）', `lv=${st.lv} exp=${st.exp}`);
  st.totalXun = 5; // 让确定性掷点落在通过率之外
  const r = Sim.breakthrough(st);
  ok(r.pass === false && st.lv === 10 && r.passRate === 55, '道试：裸考失败（通过率 55%）→ 停在 Lv10', `pass=${r.pass} rate=${r.passRate}`);
  st.pendingChoice = null; st.exp = Sim.lvl(st).expNext; st.injury = 0; Sim.addItem(st, 'DAN-017', 1, '极');
  const r2 = Sim.breakthrough(st);
  ok(r2.ok && st.lv === 11 && st.lifespan === 180, '道试：极品筑基丹通过 → Lv11 筑基一层 寿元 180', `lv=${st.lv} life=${st.lifespan}`);
  ok(Sim.countId(st, 'DAN-017') === 0, '道试：破境物被消耗');
}
// 3.3 炼丹守恒
{
  const st = Sim.newGame({ mode: 'story' });
  unlockAll(st);
  st.questIndex = 9999; // 隔离主线任务奖励，只看炼丹本身
  Sim.addItem(st, 'CAO-001', 1, '中'); Sim.addItem(st, 'CAO-002', 1, '中'); Sim.addItem(st, 'CAO-075', 1, '中');
  const b1 = Sim.countId(st, 'CAO-001'), b2 = Sim.countId(st, 'CAO-002'), b3 = Sim.countId(st, 'CAO-075'), hs = st.stones;
  const r = Sim.actAlchemy(st, 'r-huichun');
  ok(r.ok && Sim.listId(st, 'DAN-001').some(x => x.quality === '极' && x.qty === 3), '炼丹：回春丹 3 枚极品（丹印必出极品）');
  ok(Sim.countId(st, 'CAO-001') === b1 - 1 && Sim.countId(st, 'CAO-002') === b2 - 1 && Sim.countId(st, 'CAO-075') === b3 - 1 && st.stones === hs - 2, '炼丹：原料/灵石精确扣除');
  ok(Sim.countId(st, 'HUI-01') >= 1, '炼丹：丹渣入账（药渣灰+1）');
  ok(st.stats.pillsMade === 3, '炼丹：产出计数 3');
}
// 3.4 丹毒与负荷
{
  const st = Sim.newGame({ mode: 'story' });
  Sim.addItem(st, 'DAN-001', 8, '极');
  for (let i = 0; i < 7; i++) Sim.usePill(st, 'DAN-001');
  ok(st.toxin <= 3, '丹毒：封顶 3 层', String(st.toxin));
  ok(st.toxin === 2.8, '丹毒：极品每次 +0.4（7 次 = 2.8）', String(st.toxin));
  ok(st.load > 0, '负荷：服丹后负荷上升', String(st.load));
  Sim.actRest(st); ok(st.load === 0, '休整：负荷清零');
}
// 3.5 坊市算术
{
  const st = Sim.newGame({ mode: 'story' }); unlockAll(st); st.stones = 100;
  const r = Sim.buy(st, 'pill', 'DAN-001', '中');
  ok(r.ok && st.stones === 95 && Sim.countId(st, 'DAN-001') === 1, '坊市：买入中品回春丹 5 灵石');
  const s = Sim.sell(st, 'pill', 'DAN-001', '中');
  ok(s.ok && st.stones === 98 && Sim.countId(st, 'DAN-001') === 0, '坊市：卖出回收 3 灵石（< 买入价）');
  ok(Sim.priceBuy(st, 'pill', 'DAN-017', '中') === 32 && Sim.priceBuy(st, 'pill', 'DAN-025', '中') === 81, '坊市：筑基丹 32 / 金纹破境丹 81 对齐 v0.8');
  const st2 = Sim.newGame({ mode: 'story' }); unlockAll(st2); st2.stones = 0;
  ok(!Sim.buy(st2, 'pill', 'DAN-001', '中').ok, '坊市：灵石不足拒绝交易');
}
// 3.6 采药 / 灵田 / 支线
{
  const st = Sim.newGame({ mode: 'story' }); unlockAll(st);
  st.loc = 'loc-danxiacheng';
  const r = Sim.actGather(st);
  ok(r.ok && r.items && r.items[0][1] >= 1, '采药：获得当前地点灵草', JSON.stringify(r.items));
  const r2 = Sim.actFarm(st);
  ok(r2.ok && Sim.countId(st, 'HUI-01') >= 1 && Sim.countId(st, 'CAO-003') >= 2, '灵田：收灵谷/青芜草/回元灰');
  Sim.addItem(st, 'CAO-001', 5, '中');
  const r3 = Sim.actSideQuest(st, 's-01');
  ok(r3.ok && st.stones >= 25 && st.sideDone['s-01'], '支线：交付青芜草×5 → 25 灵石');
  ok(Sim.actSideQuest(st, 's-01').ok === false, '支线：不可重复交付');
}
// 3.7 战斗确定性 & 可胜性
{
  const st = Sim.newGame({ mode: 'story' }); Sim.gainExp(st, 260); Sim.moveTo(st, 'loc-qingwuwu');
  const stB = JSON.parse(JSON.stringify(st));
  const r1 = Sim.autoFight(st, 'e-tianshu'), r2 = Sim.autoFight(stB, 'e-tianshu');
  ok(r1.win && JSON.stringify(r1.lines) === JSON.stringify(r2.lines), '战斗：同状态结果完全一致（确定性）', (r1.lines || []).length + '行');
  ok(r1.lines.some(l => /击穿|破防边缘|未破防/.test(l)), '战斗：破防三分判定出现在战报中');
}
// 3.8 隐藏 Boss
{
  const st = Sim.newGame({ mode: 'story' });
  Sim.autoPlay(st, { ending: 'duanti' });
  st.ended = false; st.ending = null;
  st.loc = 'loc-shenhuang'; st.hp = Sim.stats(st).hpMax; st.injury = 0;
  const r = Sim.actHiddenBoss(st);
  ok(r.win && st.flames.indexOf('HY-09') >= 0, '隐藏 Boss：朱明残巢 → 南明离火 HY-09', 'win=' + r.win);
  ok(Sim.countId(st, 'HY-09') === 0, '隐藏源火不占背包（收集即被动生效）');
}
// 3.9 寿元坐化
{
  const st = Sim.newGame({ mode: 'sandbox', rootGrade: 'zhong', capacity: '中', origin: 'zahuo', physique: '', name: '寿尽' });
  st.age = st.lifespan - 0.05;
  Sim.advanceXun(st, 1);
  ok(st.ended && st.ending === 'zuohua', '寿尽：age ≥ lifespan → 坐化终局', `age=${st.age}/${st.lifespan}`);
}
// 3.10 事件确定性与池子
{
  const st = Sim.newGame({ mode: 'story' });
  let evCount = 0;
  for (let i = 0; i < 30; i++) { if (st.pendingChoice) Sim.resolveChoice(st, 0); st.exp = 0; Sim.endXun(st); }
  evCount = st.log.filter(x => /〔/.test(x.text)).length;
  ok(evCount > 5 && evCount < 30, '事件：30 旬内触发若干旬末事件', String(evCount));
  ok(Sim.idx().eventsByTier.small.length === 8 && Sim.idx().eventsByTier.risk.length === 8, '事件：四档池各 8 条');
}
// 3.12 每旬行动点（⚡2）：行动耗点、耗尽过旬、结束本旬
{
  const st = Sim.newGame({ mode: 'story' }); st.flags.u_cult = true;
  ok(Sim.apOf(st) === 2, '行动点：开局每旬 2 点');
  Sim.actCultivate(st); ok(st.totalXun === 0 && Sim.apOf(st) === 1, '行动点：第 1 次行动耗 1 点，未过旬');
  Sim.endXun(st); ok(st.totalXun === 1 && Sim.apOf(st) === 2, '结束本旬：时间 +1 旬、行动点回满');
  Sim.actCultivate(st); Sim.actCultivate(st); ok(st.totalXun === 2 && Sim.apOf(st) === 2, '行动点：耗尽自动进入下一旬并回满');
  ok((st.stats.totalExp || 0) > 0, '统计：累计修为 totalExp 已记账', String(st.stats.totalExp));
}
// 3.13 开局默认 Lv1 + 系统逐步解锁
{
  const st0 = Sim.newGame({ mode: 'story' }); Sim.checkQuests(st0);
  ok(st0.lv === 1 && st0.exp === 0 && st0.questIndex === 0, '开局：正典沈渡从 Lv1 开始（不自动跳级）', 'lv' + st0.lv + ' q' + st0.questIndex);
  ok(!Sim.isUnlocked(st0, 'cult') && !Sim.isUnlocked(st0, 'explore') && !Sim.isUnlocked(st0, 'alchemy'), '解锁：开局只开放采药/休整，修炼/战斗/炼丹均未解锁');
  const lc = Sim.actCultivate(st0); ok(!lc.ok && lc.msg.indexOf('🔒') === 0, '解锁：未解锁的修炼被引擎拦下', lc.msg.slice(0, 20));
  ok(Sim.actGather(st0).ok && Sim.actRest(st0).ok, '开局：采药/休整可用');
  Sim.checkQuests(st0);
  ok(st0.lv === 1 && st0.questIndex === 0, '开局：2 次行动后仍 Lv1（首任务需行动满 3 次）', 'lv' + st0.lv + ' act' + st0.actions);
  Sim.endXun(st0); Sim.checkQuests(st0);
  ok(st0.lv === 1 && st0.questIndex === 1 && st0.exp >= 30 && st0.exp < 100 && Sim.isUnlocked(st0, 'cult'), '开局：3 次行动 → 「验脉之辱」完成 → 解锁修炼（Lv1，约 38/100，不升级）',  'lv' + st0.lv + ' exp' + st0.exp);
  ok(!Sim.isUnlocked(st0, 'explore') && !Sim.isUnlocked(st0, 'market'), '解锁：历练/坊市仍未解锁（需「灵祠的红绳」）');
  Sim.actCultivate(st0); Sim.actCultivate(st0); if (st0.pendingChoice) Sim.resolveChoice(st0, 0); Sim.checkQuests(st0); Sim.endXun(st0); if (st0.pendingChoice) Sim.resolveChoice(st0, 0); Sim.checkQuests(st0);
  ok(st0.lv === 2 && st0.questIndex === 2 && Sim.isUnlocked(st0, 'explore') && Sim.isUnlocked(st0, 'market'), '开局：6 次行动 → 「丹炉殿的破炉」完成 → 仅升到 Lv2（放慢前期节奏）+ 解锁历练/坊市', 'lv' + st0.lv + ' q' + st0.questIndex);
  ok(!Sim.isUnlocked(st0, 'alchemy') && !Sim.isUnlocked(st0, 'quench') && !Sim.isUnlocked(st0, 'abode'), '解锁：炼丹/淬体/洞府仍锁（分别第3/4/6章）');
  const st1 = Sim.newGame({ mode: 'sandbox', rootGrade: 'zhong', capacity: '中', origin: 'zahuo', name: 'X' }); Sim.checkQuests(st1);
  ok(st1.lv === 1 && st1.exp === 0 && !Sim.isUnlocked(st1, 'cult'), '开局：沙盒修士同样 Lv1、同样需学吐纳');
}
// 3.14 百炼炉 · 炉解（守恒：原物-1 → 源质 + 回元灰）
{
  const st = Sim.newGame({ mode: 'story' }); unlockAll(st); st.questIndex = 9999; st.ap = 2;
  Sim.addItem(st, 'CAO-001', 1, '中');
  const sy0 = st.furnace.sy, h0 = Sim.countId(st, 'HUI-01'), c0 = Sim.countId(st, 'CAO-001');
  const r = Sim.actLujie(st, 'CAO-001');
  ok(r.ok && st.furnace.sy === sy0 + 1 && Sim.countId(st, 'HUI-01') === h0 + 1 && Sim.countId(st, 'CAO-001') === c0 - 1, '炉解：青芜草 → 源质+1、回元灰+1（原物-1）', r.msg);
  Sim.addItem(st, 'DAN-001', 1, '极'); st.ap = 2; const sy1 = st.furnace.sy;
  const r2 = Sim.actLujie(st, 'DAN-001', '极');
  ok(r2.ok && st.furnace.sy === sy1 + 2, '炉解：极品丹额外 +1 源质（1 转极品 → 源质+2）', 'sy=' + st.furnace.sy);
  ok(!Sim.actLujie(st, 'HUI-01').ok, '炉解：回元灰本身不可再拆');
  ok(!Sim.actLujie(st, 'CAO-099').ok, '炉解：不存在物品被拒');
  const st2 = Sim.newGame({ mode: 'story' }); st2.questIndex = 9999; Sim.addItem(st2, 'CAO-001', 1, '中');
  ok(!Sim.actLujie(st2, 'CAO-001').ok && st2.furnace.sy === 0, '炉解：未拿到小破炉时被拦下');
}
// 3.15 百炼炉 · 炉铸炼器（源质 + 灵草 + 灵石 → 灵宝）
{
  const st = Sim.newGame({ mode: 'story' }); unlockAll(st); st.questIndex = 9999; st.ap = 2;
  st.furnace.sy = 20; st.stones = 100; Sim.addItem(st, 'CAO-002', 2, '中');
  const sy0 = st.furnace.sy, st0 = st.stones, c0 = Sim.countId(st, 'CAO-002');
  const r = Sim.actForge(st, 'f-baohu');
  ok(r.ok && st.treasures.indexOf('BAO-13') >= 0 && st.furnace.sy === sy0 - 5 && st.stones === st0 - 10 && Sim.countId(st, 'CAO-002') === c0 - 2, '炉铸炼器：赤目护腕（耗 源质5 + 回春花2 + 灵石10）');
  ok(st.equip.treasure === 'BAO-13', '炉铸炼器：铸成自动装备灵宝');
  ok(!Sim.actForge(st, 'f-baohu').ok, '炉铸炼器：已有灵宝不可重铸');
  const st2 = Sim.newGame({ mode: 'story' }); st2.questIndex = 9999; st2.flags.u_furnace = true; st2.flags.u_lujie = true; st2.flags.u_market = true; st2.ap = 2; st2.furnace.sy = 20; st2.stones = 100; Sim.addItem(st2, 'CAO-002', 2, '中');
  ok(!Sim.actForge(st2, 'f-baohu').ok, '炉铸炼器：第 3 章未开炉中庐/器坊时被拦下');
  st.furnace.sy = 0; ok(!Sim.canForge(st, 'f-yangmai').ok, '炉铸炼器：源质不足被拒');
}
// 3.16 百炼炉 · 药圃与炉灰催生（留种 → 生长 → 撒灰 → 收获）
{
  const st = Sim.newGame({ mode: 'story' }); unlockAll(st); st.questIndex = 9999; st.ap = 2;
  Sim.addItem(st, 'CAO-001', 2, '中'); Sim.addItem(st, 'HUI-01', 2, '中');
  const seed0 = Sim.countId(st, 'CAO-001');
  const p = Sim.actPlant(st, 0, 'CAO-001');
  ok(p.ok && Sim.countId(st, 'CAO-001') === seed0 - 1 && st.garden.plots[0].grow === 4, '药圃：留 1 株青芜草作种 → 4 旬成熟');
  ok(!Sim.actPlant(st, 0, 'CAO-002').ok, '药圃：同一垄已占用不可重播');
  st.ap = 2; const a1 = Sim.actAsh(st, 0);
  ok(a1.ok && st.garden.plots[0].grow === 2 && st.garden.plots[0].ash === 1 && Sim.countId(st, 'HUI-01') === 1, '药圃：撒回元灰催生 −2 旬、+1 产量（回元灰-1）');
  st.ap = 2; const a2 = Sim.actAsh(st, 0);
  ok(a2.ok && st.garden.plots[0].grow === 0 && st.garden.plots[0].ash === 2, '药圃：第二次撒灰 → 立即成熟（上品）');
  ok(!Sim.actAsh(st, 0).ok, '药圃：成熟后不再催生');
  st.ap = 2; const h = Sim.actHarvest(st, 0);
  ok(h.ok && Sim.listId(st, 'CAO-001').some(x => x.quality === '上' && x.qty === 5) && st.garden.plots[0] === null, '药圃：收获 青芜草×5（基础 3 + 灰 2）· 上品');
  // 灰上限（未熟时）+ 自然生长 + 缺种
  Sim.addItem(st, 'CAO-002', 1, '中'); Sim.addItem(st, 'HUI-02', 3, '中'); st.ap = 2;
  ok(Sim.actPlant(st, 1, 'CAO-002').ok && st.garden.plots[1].grow === 5, '药圃：第 2 垄播回春花（5 旬）');
  st.ap = 2; Sim.actAsh(st, 1); st.ap = 2; Sim.actAsh(st, 1);
  const huiLeft = Sim.countId(st, 'HUI-02');
  const a3 = Sim.actAsh(st, 1);
  ok(!a3.ok && st.garden.plots[1].grow === 1 && Sim.countId(st, 'HUI-02') === huiLeft, '药圃：每茬至多施灰 2 次（未熟也不能再施，不扣灰）');
  ok(!Sim.actPlant(st, 0, 'CAO-009').ok, '药圃：境界不足/无种株不能播种');
  Sim.pendingChoice = null; st.ap = 2; Sim.advanceXun(st, 1); Sim.pendingChoice = null;
  ok(st.garden.plots[1].grow === 0, '药圃：自然生长每旬 −1，满旬成熟');
  st.ap = 2; const h2 = Sim.actHarvest(st, 1);
  ok(h2.ok && Sim.listId(st, 'CAO-002').some(x => x.quality === '上' && x.qty === 5), '药圃：自然+施灰收获 回春花×5 · 上品');
}

// 3.17 剧情对话队列（序章 / 章节演出 / 回放）
{
  const st = Sim.newGame({ mode: 'story' });
  const sc = Sim.nextScene(st);
  ok(sc && sc.id === 'open' && st.sceneQueue.length === 1, '剧情：正典开局入队序章《验脉之辱》');
  ok(Sim.finishScene(st) === null && st.seenScenes.open === true && st.log.some(x => /【剧情】/.test(x.text)), '剧情：看完序章 → 记入 seenScenes 与编年史');
  const sb = Sim.newGame({ mode: 'sandbox', rootGrade: 'zhong', capacity: '中', origin: 'zahuo', name: 'X' });
  ok(Sim.nextScene(sb) && Sim.nextScene(sb).id === 'open-sandbox', '剧情：沙盒开局入队《半座山门青芜宗》');
  Sim.skipScenes(sb); ok(sb.sceneQueue.length === 0 && sb.seenScenes['open-sandbox'], '剧情：skipScenes 清空队列并标记已看');
  const s2 = Sim.newGame({ mode: 'story' }); Sim.skipScenes(s2);
  s2.questIndex = 1; s2.actions = 6; Sim.checkQuests(s2);
  ok(Sim.isUnlocked(s2, 'furnace') && Sim.isUnlocked(s2, 'lujie') && Sim.isUnlocked(s2, 'plant') && s2.furnace.sy >= 4 && Sim.nextScene(s2) && Sim.nextScene(s2).id === 'c1-furnace', '剧情：完成「丹炉殿的破炉」→ 得百炼炉/炉解/药圃/源质 + 入队《丹炉殿的破炉》');
  ok(story.st.sceneQueue.length === 0 && Object.keys(story.st.seenScenes).length >= 50, '剧情：自动通关触发 ' + Object.keys(story.st.seenScenes).length + ' 段剧情且队列清空');
}
// 3.18 历法与快进（1 旬 = 10 天；连续过旬；遇抉择/寿尽停下）
{
  const st = Sim.newGame({ mode: 'story' }); Sim.skipScenes(st); st.questIndex = 9999; st.pendingChoice = null;
  const x0 = st.totalXun;
  const r = Sim.skipXun(st, 3);
  ok(r.ok && r.done >= 1 && r.done <= 3 && st.totalXun === x0 + r.done && r.days === r.done * 10, '快进：连续过旬 +' + r.done + ' 旬（' + r.days + ' 天）', r.msg);
  if (st.pendingChoice) Sim.resolveChoice(st, 0);
  st.pendingChoice = { id: 'cv-01', title: '路边伤者', text: '…', options: [{ text: 'a' }, { text: 'b' }, { text: 'c' }] };
  const x1 = st.totalXun; const r2 = Sim.skipXun(st, 5);
  ok(!r2.ok && r2.done === 0 && st.totalXun === x1, '快进：有待抉择事件时停下，不推进时间');
  st.pendingChoice = null;
  const st2 = Sim.newGame({ mode: 'story' }); Sim.skipScenes(st2); st2.questIndex = 9999;
  st2.age = st2.lifespan - 0.02;
  const r3 = Sim.skipXun(st2, 10);
  ok(st2.ended && st2.ending === 'zuohua' && r3.done < 10, '快进：寿尽自动停下（坐化终局）', 'done=' + r3.done);
  ok(Sim.skipXun(st2, 1).ok === false, '快进：终局后不再推进');
}
// 3.19 回合制战斗 · 队伍演出（男主 + 同行同伴）
{
  const st = Sim.newGame({ mode: 'story' }); unlockAll(st); st.companions = ['苏青梧', '白阿离', '桑禾', '谢观澜']; st.questIndex = 9999;
  const dummy = { id: 'd3', name: '试招木桩', lv: 60, kind: 'dummy', weak: null, A: 636, hp: 999999, atk: 10, def: 50, lingDef: 50, chargeMult: 2.4, chargeEvery: 3, poZhan: 99, exp: 0, stones: 0 };
  const r = Sim.autoFight(st, dummy);
  const txt = r.lines.join('\n');
  ok(/【队伍】沈渡 \+ 苏青梧·丹火掠阵 \/ 白阿离·机枢弩匣 \/ 桑禾·赤檀灵障 \/ 谢观澜·观照识海/.test(txt), '战斗队伍演出：男主 + 4 同伴入队战报');
  ok(/第1回合 白阿离机枢弩/.test(txt) && /第1回合 苏青梧丹火/.test(txt) && /第1回合 桑禾的赤檀灵障/.test(txt) && /第1回合 谢观澜/.test(txt), '战斗队伍演出：首回合同伴助战台词（弩/丹火/灵障/观照）');
}
// 3.11 数据闭环抽查
{
  const st = story.st;
  ok(st.flames.length >= 8 && st.pets.length === 8, '通关收集：奇焰 ≥8、灵宠 8', st.flames.length + '/' + st.pets.length);
  ok(st.techniques.length >= 10, '通关收集：功法/术法 ≥10', String(st.techniques.length));
  ok(st.stones > 0 && st.stats.breaks === 8, '通关：8 次大突破全部完成', 'breaks=' + st.stats.breaks);
}

// ---------- 4. 全系统功能（洞府/宗门/灵符/灵食/奇遇/抉择/环境/炉印/守城/传承） ----------
section('4. 全系统功能（v2 补全项）');
// 4.1 四时与灵潮
{
  const a = Sim.newGame({ mode: 'story' }), b = Sim.newGame({ mode: 'story' }); b.totalXun = 9;
  ok(['春生', '夏炎', '秋收', '冬藏'].indexOf(Sim.seasonName(a)) >= 0 && ['平年', '大年', '小年'].indexOf(Sim.tideName(a)) >= 0, '节气/灵潮：名称有效', Sim.seasonName(a) + '·' + Sim.tideName(a));
  ok(Sim.cultivationRate(b) > Sim.cultivationRate(a) * 1.05, '节气：冬藏修速高于春生', Sim.cultivationRate(a).toFixed(1) + ' → ' + Sim.cultivationRate(b).toFixed(1));
}
// 4.2 界域环境 + 界压负荷
{
  const st = Sim.newGame({ mode: 'sandbox', rootGrade: 'bo', capacity: '中', origin: 'zahuo', name: 'ENV' });
  st.lv = 30; st.loc = 'loc-shenhuang';
  const e1 = Sim.envOf(st);
  ok(e1.cultMult < 1 && e1.notes.some(n => n.indexOf('界压') >= 0), '环境：神界未合体界压 ×0.8', String(e1.cultMult));
  const l0 = st.load; Sim.advanceXun(st, 1);
  ok(st.load - l0 >= Math.round(Sim.stats(st).safeLoad * 0.08), '环境：界压每旬负荷 +10%', (st.load - l0) + '/' + Sim.stats(st).safeLoad);
  st.lv = 61; ok(Sim.envOf(st).cultMult === 1, '环境：合体（Lv61）后界压解除');
  st.lv = 30; st.loc = 'loc-qingchenxiang'; ok(Sim.envOf(st).cultMult === 0.7, '环境：仙界驳脉纯度天劫 ×0.7');
  st.lv = 55; st.loc = 'loc-guixu-waihuan'; ok(Sim.envOf(st).cultMult === 0.5, '环境：归墟 ×0.5');
}
// 4.3 洞府归庐一旬（设施/账本/田力/浊气/升级/清浊/改种）
{
  const st = Sim.newGame({ mode: 'story' }); unlockAll(st); st.questIndex = 9999; Sim.moveTo(st, 'loc-danxiacheng'); st.injury = 0;
  st.abode.lv.fushi = 1; st.companions = ['苏青梧', '谢观澜', '桑禾', '白阿离'];
  Sim.addItem(st, 'HUI-01', 1, '中'); // 预置一份回元灰（来自此前丹房）
  const b0 = st.stones, h0 = Sim.countId(st, 'HUI-01');
  const r = Sim.actAbode(st);
  ok(r.ok && st.stones > b0, '归庐：聚灵阵净储备为正', b0 + '→' + st.stones);
  ok(Sim.countId(st, 'HUI-01') >= h0 + 1, '归庐：丹房 + 苏青梧产药渣灰（含田力消耗）');
  ok(Sim.countId(st, 'MAT-FUZHI') >= 1 && Sim.countId(st, 'MAT-LINGMO') >= 1, '归庐：符室 + 谢观澜产符纸灵墨');
  ok(Sim.countId(st, 'CAO-003') >= 2 && Sim.countId(st, 'CAO-002') >= 1, '归庐：灵田收灵谷与作物', '谷' + Sim.countId(st, 'CAO-003'));
  ok(st.abode.fieldPower >= 1, '归庐：施回元灰 → 田力上升', String(st.abode.fieldPower));
  ok(st.abode.turbidity >= 1, '归庐：浊气入账', String(st.abode.turbidity));
  st.stones = 500; const up = Sim.actUpgrade(st, 'juling');
  ok(up.ok && st.abode.lv.juling === 2, '洞府：升级聚灵阵 Lv2（-200 灵石）');
  const p = Sim.actAbode(st);
  ok(p.ok && p.ledger.some(l => /采 60/.test(l)), '洞府：升级后聚灵阵采 60 当量', p.ledger[0]);
  const crop = Sim.setCrop(st, 0, 'CAO-002'); ok(crop.ok, '灵田：改种回春花');
  const bad = Sim.setCrop(st, 0, 'CAO-017'); ok(!bad.ok, '灵田：境界不足不可种地火芝');
  st.abode.turbidity = 15; const pu = Sim.actPurge(st); ok(pu.ok && st.abode.turbidity === 5, '洞府：清浊 10 灵石 → 浊气 −10');
  ok(Sim.abodePreview(st).harvest >= 2 && Sim.abodePreview(st).gather === 60, '洞府：abodePreview 预览一致');
}
// 4.4 灵符
{
  const st = Sim.newGame({ mode: 'story' }); unlockAll(st); st.questIndex = 9999;
  Sim.addItem(st, 'MAT-FUZHI', 4, '中'); Sim.addItem(st, 'MAT-LINGMO', 4, '中');
  const r = Sim.actFuCraft(st, 'r-fu-huo'); ok(r.ok && Sim.countId(st, 'FU-001') === 2, '灵符：制符 → 引火符×2');
  const r2 = Sim.actFuCraft(st, 'r-fu-qing'); ok(r2.ok && Sim.countId(st, 'FU-011') === 1, '灵符：清心符×1');
  st.toxin = 2; st.hp = Math.round(Sim.stats(st).hpMax * 0.5);
  const hp0 = st.hp; const u = Sim.useTalisman(st, 'FU-011');
  ok(u.ok && st.toxin === 1 && st.hp > hp0, '灵符：清心符清丹毒并回血', 'toxin ' + st.toxin);
  const no = Sim.useTalisman(st, 'FU-001'); ok(!no.ok, '灵符：攻击符需在战斗中使用');
}
// 4.5 灵食厨房
{
  const st = Sim.newGame({ mode: 'story' }); unlockAll(st); st.questIndex = 9999;
  Sim.addItem(st, 'CAO-003', 4, '中'); Sim.addItem(st, 'CAO-077', 2, '中');
  const fail = Sim.actCook(st, 'SHI-01'); ok(!fail.ok, '灵食：无厨房不可烹饪');
  st.abode.lv.chufang = 1;
  const r = Sim.actCook(st, 'SHI-01'); ok(r.ok && Sim.countId(st, 'SHI-01') === 2, '灵食：灵谷糕×2');
  const u = Sim.useFood(st, 'SHI-01'); ok(u.ok && st.buff.atkNext >= 0.1, '灵食：灵谷糕 → 下场战斗出力+10%');
}
// 4.6 围炉夜话
{
  const st = Sim.newGame({ mode: 'story' }); unlockAll(st); st.abode.lv.chufang = 1; st.questIndex = 9999;
  const d0 = st.dao.护 + st.dao.问 + st.dao.容;
  const r = Sim.actWeitan(st); const d1 = st.dao.护 + st.dao.问 + st.dao.容;
  ok(r.ok && d1 === d0 + 1 && st.buff.cultTurns >= 1 && st.buff.cultPct === 0.10, '围炉夜话：道心最低一念 +1、修速 buff 生效');
  ok(!Sim.actWeitan(st).ok, '围炉夜话：3 旬冷却');
}
// 4.7 抉择事件 / 奇遇 / 守城（通关全程断言）
{
  ok(story.st.choiceCounter >= 3, '抉择事件：通关过程至少经历 3 次抉择', String(story.st.choiceCounter));
  const ds = story.st.dao.护 + story.st.dao.问 + story.st.dao.容;
  ok(ds >= 7, '道心三念：抉择积累后道心成长', JSON.stringify(story.st.dao));
  ok(story.st.stats.adv >= 3, '奇遇：通关过程触发 ≥3 次奇遇', String(story.st.stats.adv));
  ok(story.st.kills['e-shoucheng'] >= 1 && story.st.stats.sieges >= 1, '守城战：灵都码头三波守城完成', 'sieges=' + story.st.stats.sieges);
  ok(story.r.trace.some(t => /守城战: 胜/.test(t)), '守城战：战报为三波波次战', JSON.stringify(story.r.trace.filter(t => /守城/.test(t))));
  const st = Sim.newGame({ mode: 'story' });
  st.pendingChoice = { id: 'cv-01', title: '路边伤者', text: '…', options: [{ text: 'a' }, { text: 'b' }, { text: 'c' }] };
  ok(!Sim.actRest(st).ok, '抉择：待抉择时行动被拦下');
  const rc = Sim.resolveChoice(st, 0);
  ok(rc.ok && st.pendingChoice === null && st.dao.护 === 2 && st.karma.gongde === 1, '抉择：先救人 → 护+1、功德+1', JSON.stringify(st.karma));
}
// 4.8 百炼炉战斗四操作（木桩）
{
  const st = JSON.parse(JSON.stringify(story.st));
  st.ended = false; st.ending = null; st.pendingChoice = null; st.hp = Sim.stats(st).hpMax; st.injury = 0; st.furnace.durability = 150; st.load = 0; st.toxin = 0;
  st.techniques = ['XG-73', 'SF-01']; st.equip.main = 'XG-73'; st.equip.art = 'SF-01';
  Sim.addItem(st, 'DAN-001', 5, '极');
  const dummy = { id: 'dummy', name: '试招木桩', lv: 60, kind: 'dummy', weak: null, A: 636, hp: 999999, atk: 10, def: 50, lingDef: 50, chargeMult: 2.4, chargeEvery: 3, poZhan: 99, exp: 0, stones: 0 };
  const r = Sim.autoFight(st, dummy);
  const txt = r.lines.join('\n');
  ok(/炉天罩/.test(txt), '战斗：护印·炉天罩（产盾、耗耐久）');
  ok(/炉解残韵/.test(txt), '战斗：炉解残韵（+2 炉火、记招）');
  ok(/炉录·借招打招/.test(txt), '战斗：炉录（借招打招）');
  ok(/炉爆·逆序/.test(txt), '战斗：炉爆（3 炉火）');
  ok(st.furnace.durability < 150, '战斗：炉天罩消耗炉壁耐久', String(st.furnace.durability));
}
// 4.9 负荷三档（爆体 / 过载）
{
  const st = Sim.newGame({ mode: 'story' }); st.questIndex = 9999; st.hp = Sim.stats(st).hpMax;
  st.load = Math.round(Sim.stats(st).safeLoad * 1.25);
  const dummy = { id: 'd2', name: '木桩', lv: 2, kind: 'dummy', weak: null, A: 12, hp: 99999, atk: 5, def: 5, lingDef: 5, chargeMult: 2, chargeEvery: 4, poZhan: 99, exp: 0, stones: 0 };
  const r = Sim.autoFight(st, dummy);
  ok(!r.win && r.fainted && r.lines.join('').indexOf('爆体') >= 0, '负荷：≥120% 爆体倒地', 'rounds=' + r.rounds);
}
// 4.10 丹毒 3 层减效 / 越阶服丹
{
  const st = Sim.newGame({ mode: 'story' }); st.questIndex = 9999;
  Sim.addItem(st, 'DAN-001', 4, '极'); const S = Sim.stats(st);
  st.hp = 1; st.toxin = 3; Sim.usePill(st, 'DAN-001'); const weak = st.hp - 1;
  st.hp = 1; st.toxin = 0; Sim.usePill(st, 'DAN-001'); const normal = st.hp - 1;
  ok(weak > 0 && weak < normal * 0.6, '丹毒 3 层：药效减半', weak + ' vs ' + normal);
  const st2 = Sim.newGame({ mode: 'sandbox', rootGrade: 'shang', capacity: '中', origin: 'zahuo', name: 'OV' }); st2.questIndex = 9999;
  Sim.addItem(st2, 'DAN-057', 1, '中'); st2.hp = 1;
  const l0 = st2.load; const h0 = st2.hp; Sim.usePill(st2, 'DAN-057'); const gained = st2.hp - h0;
  ok(st2.load - l0 >= 200 && gained < Math.round(Sim.stats(st2).hpMax * 0.45), '越阶服丹：八转丹在炼气期 → 负荷×2、药效减半', 'load+' + (st2.load - l0) + ' heal=' + gained);
}
// 4.11 宗门（通关态：百炉宗已开山）
{
  const st = JSON.parse(JSON.stringify(story.st));
  st.ended = false; st.ending = null; st.pendingChoice = null; st.injury = 0; st.hp = Sim.stats(st).hpMax; st.load = 0;
  ok(st.sect.founded && st.sect.tier >= 2, '宗门：通关态百炉宗已开山升格', 'tier=' + st.sect.tier + ' 弟子=' + st.sect.disciples);
  const g0 = st.sect.gongxun, r0 = st.sect.reserve;
  const r = Sim.actSectRun(st);
  ok(r.ok && st.sect.tier === 3 && st.sect.gongxun > g0 && st.sect.reserve > r0, '宗门：一旬结算 → 升格大宗、炉勋/储备增长', 'tier=' + st.sect.tier);
  st.pendingChoice = null; const d0 = st.sect.disciples; const rc = Sim.actSectRecruit(st); ok(rc.ok && st.sect.disciples > d0, '宗门：收徒');
  st.pendingChoice = null; const gx0 = st.sect.gongxun; const tk = Sim.actSectTask(st); ok(tk.ok && st.sect.gongxun > gx0, '宗门：派遣任务得炉勋');
  st.sect.gongxun = 50; const ex = Sim.actSectExchange(st, 'ex-stone'); ok(ex.ok && st.sect.gongxun === 30, '宗门：炉勋兑换灵石包');
  st.pendingChoice = null; st.hp = Sim.stats(st).hpMax; st.injury = 0; const tn = Sim.actSectTournament(st); ok(tn.win === true, '宗门：大比获胜', 'rounds=' + tn.rounds);
  st.pendingChoice = null; st.hp = Sim.stats(st).hpMax; st.injury = 0; st.furnace.durability = st.furnace.maxDurability; const df = Sim.actSectDefend(st);
  ok(df.win === true && df.lines.join('').indexOf('第3波') >= 0, '宗门：守山战三波获胜', 'rounds=' + df.rounds);
  st.sect.gongxun = 0; ok(!Sim.actSectExchange(st, 'ex-stone').ok, '宗门：炉勋不足拒绝兑换');
}
// 4.12 周目传承
{
  const st2 = Sim.newGamePlus(story.st);
  ok(st2.lv === 1 && st2.ngPlus === 1 && st2.stones >= 300 && st2.techniques.indexOf('XG-65') >= 0 && st2.techniques.indexOf('SF-16') >= 0, '传承：新周目继承前世最高功法/术法与灵石', 'tech=' + st2.techniques.join(','));
  ok(Sim.countId(st2, 'DAN-001') >= 3, '传承：新周目带 3 枚极品回春丹');
}

// ---------- 汇总 ----------
console.log('\n========== 测试汇总 ==========');
console.log('PASS ' + pass + ' / FAIL ' + fail);
if (fail) { console.log('失败项：\n - ' + fails.join('\n - ')); process.exit(1); }
else console.log('全部通过 ✔');
