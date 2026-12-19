// 百脉一炉 · 终端可玩版（开发/验证用；正版双击玩请用 百脉一炉模拟器.html）
// 用法：node simulator/cli.js   或   node simulator/cli.js --auto story
const readline = require('readline');
const fs = require('fs');
const path = require('path');
const Sim = require(path.join(__dirname, 'engine', 'engine.js'));
const SAVE = path.join(__dirname, 'save.json');

if (process.argv.indexOf('--auto') >= 0) {
  const mode = process.argv[process.argv.indexOf('--auto') + 1] || 'story';
  const st = Sim.newGame({ mode: mode === 'story' ? 'story' : 'sandbox' });
  const r = Sim.autoPlay(st, { ending: 'gonglu' });
  console.log(`[自动通关] ${mode}：steps=${r.steps} lv=${st.lv} age=${st.age} xun=${st.totalXun} ending=${st.ending} fights=${st.stats.fights}/${st.stats.wins} breaks=${st.stats.breaks}`);
  console.log('\n===== 最近 40 条日志 =====');
  st.log.slice(-40).forEach(l => console.log(`[${l.xun}旬] ${l.text}`));
  process.exit(0);
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = q => new Promise(res => rl.question(q, a => res(a.trim())));
let st = null;

function bar(cur, max, n) { const k = Math.max(0, Math.min(n, Math.round(cur / max * n))); return '█'.repeat(k) + '░'.repeat(n - k); }
function status() {
  const S = Sim.stats(st), L = Sim.lvl(st), loc = Sim.location(st), q = Sim.currentQuest(st);
  const outc = ['凡炉', '灵炉', '玄炉', '天炉·归元'][st.furnace.tier];
  console.log('\n──────────────────────────────────────────────');
  console.log(`【${st.name}】Lv${st.lv} ${L.stage}（${Sim.realmOfLv(st.lv).name}）  ${Math.floor(st.age)}/${st.lifespan} 岁  ${st.mode === 'story' ? '正典' : '沙盒'}`);
  console.log(`修为 ${st.exp}/${L.expNext == null ? '—' : L.expNext} ${L.expNext ? bar(st.exp, L.expNext, 16) : ''}`);
  console.log(`气血 ${st.hp}/${S.hpMax} ${bar(st.hp, S.hpMax, 12)}  灵力 ${st.mp}/${S.mpMax} ${bar(st.mp, S.mpMax, 12)}`);
  console.log(`负荷 ${Math.round(st.load / S.safeLoad * 100)}%  丹毒 ${st.toxin}/3  伤势 ${st.injury ? st.injury + '旬' : '无'}  灵石 ${st.stones}  悟性 ${Sim.wuValue(st)}  修速 ${Sim.cultivationRate(st).toFixed(1)}/旬`);
  console.log(`六维 力${S.atk.toFixed(1)} 御${S.def.toFixed(1)} 载${S.zai.toFixed(1)} 速${S.su.toFixed(1)} 识${S.shi.toFixed(1)}  体魄 筋${st.body.筋骨}/脉${st.body.经脉}/丹${st.body.丹田}/魂${st.body.神魂}`);
  console.log(`位置 ${loc.name}（${Sim.D().world.planes.find(p => p.id === loc.plane).name}）  ${outc} 耐久 ${st.furnace.durability}/${st.furnace.maxDurability}  同伴 ${st.companions.length}/4  灵${st.spirits.length}/4  灵宠 ${st.pets.length}/8  奇焰 ${st.flames.length}`);
  if (st.endingReady && !st.ended) console.log('★ 终局已开启：可在主菜单选「结局」（续灯/断梯/共炉）');
  if (q) console.log(`主线 第${q.ch}章 · ${q.title}（${q.type === 'go' ? '前往：' + Sim.location(q.loc).name + (q.lvReq ? ' Lv' + q.lvReq : '') : q.type === 'fight' ? '击败 ' + Sim.enemyOf(q.target).name : q.type === 'boss' ? 'Boss：' + Sim.enemyOf(q.target).name + '（Lv' + Sim.enemyOf(q.target).lv + '）' : q.type === 'item' ? '交付 ' + Sim.nameOf(q.target) + '×' + (q.qty || 1) + '（可通过炼丹/购买获得）' : '突破至 Lv' + q.target + '（先修满修为再选「道试突破」）'}）`);
  else console.log('主线：已全部完成');
  if (st.ended) console.log('◆ 此生已终：' + st.ending);
}
function showResult(r) {
  if (!r) return;
  if (r.lines) { r.lines.forEach(l => console.log('   ' + l)); }
  else if (r.msg) console.log('   ' + r.msg);
}
function drainScenes() {
  if (!st || !st.sceneQueue || !st.sceneQueue.length) return;
  while (Sim.nextScene(st)) {
    const sc = Sim.nextScene(st);
    console.log('\n┌─ ' + (sc.chapter ? '第' + sc.chapter + '章 · 剧情' : '序章 · 剧情') + ' ' + (sc.icon || '') + ' 《' + sc.title + '》');
    sc.lines.forEach(l => {
      if (!l.w || l.w === 'narr') console.log('  ' + l.t);
      else { const c = Sim.D().story.chars[l.w] || { name: l.w }; console.log('  [' + c.name + '] ' + l.t); }
    });
    console.log('└─');
    Sim.finishScene(st);
  }
}
async function main() {
  console.log('══ 百脉一炉 · 修仙模拟器（终端版）══');
  console.log('1) 正典·沈渡   2) 沙盒修士   3) 自动通关演示   9) 读取存档');
  const c = await ask('选择> ');
  if (c === '9') { st = JSON.parse(fs.readFileSync(SAVE, 'utf8')); console.log('已读档。'); }
  else if (c === '3') { const s = Sim.newGame({ mode: 'story' }); const r = Sim.autoPlay(s, { ending: 'gonglu' }); console.log(`自动通关：${r.steps} 步，Lv${s.lv}，结局 ${s.ending}`); s.log.slice(-25).forEach(l => console.log(' [' + l.xun + '] ' + l.text)); rl.close(); return; }
  else if (c === '2') {
    const name = await ask('道号（回车=无名修士）> ') || '无名修士';
    const g = await ask('灵根 1天2上3中上4中5驳6异7无（回车=5驳脉）> ') || '5';
    const gm = { '1': 'tian', '2': 'shang', '3': 'zhongshang', '4': 'zhong', '5': 'bo', '6': 'yi', '7': 'wu' };
    const cap = await ask('容量 1小2中3大4海（回车=2中）> ') || '2';
    const cm = { '1': '小', '2': '中', '3': '大', '4': '海' };
    st = Sim.newGame({ mode: 'sandbox', name, rootGrade: gm[g] || 'bo', capacity: cm[cap] || '中', origin: 'zahuo', physique: '' });
  } else st = Sim.newGame({ mode: 'story' });
  Sim.checkQuests(st);
  while (true) {
    drainScenes();
    status();
    if (st.ended) { console.log(st.ended && st.ending === 'zuohua' ? Sim.D().endings.zuohua.after : (Sim.D().endings[st.ending] || {}).after); const k = await ask('传承转世（新周目）？y/N> '); if (k === 'y' || k === 'Y') { st = Sim.newGamePlus(st); console.log('传承转世：第 ' + st.ngPlus + ' 周目开始。'); continue; } break; }
    if (st.pendingChoice) { console.log('【抉择】' + st.pendingChoice.title + '：' + st.pendingChoice.text); st.pendingChoice.options.forEach((o, i) => console.log('  ' + (i + 1) + ') ' + o.text)); const k = parseInt(await ask(' 选择> '), 10) || 1; showResult(Sim.resolveChoice(st, Math.max(0, Math.min(st.pendingChoice.options.length - 1, k - 1)))); continue; }
    console.log(' 1修炼 2淬体 3采药 4灵田 5炼丹 6历练 7挑战Boss 8隐藏Boss 9坊市 10服丹/装备 11支线 12移动 13休整 14道试突破 15任务 16自动通关 17存档 18结局 19归庐 20制符 21围炉 22宗门一旬 23守山战 24清浊 25炉解 26炉铸 27药圃 28温炉 0退出');
    const cmd = await ask('> ');
    if (cmd === '0') break;
    if (cmd === '1') showResult(Sim.actCultivate(st));
    else if (cmd === '2') showResult(Sim.actQuench(st));
    else if (cmd === '3') showResult(Sim.actGather(st));
    else if (cmd === '4') showResult(Sim.actFarm(st));
    else if (cmd === '5') {
      const rs = Sim.D().items_recipes.recipes;
      rs.forEach((r, i) => { const c2 = Sim.canCraft(st, r.id); console.log(`  ${i + 1}) ${r.name} → ${Sim.nameOf(r.pillId)}×${r.output}（需${['凡炉', '灵炉', '玄炉', '天炉'][r.minFurnaceTier]}，${r.stones}灵石，${r.ingredients.map(x => Sim.nameOf(x[0]) + '×' + x[1]).join('+')}）${c2.ok ? ' ✔可炼' : ' ✘' + c2.why}`); });
      const k = parseInt(await ask(' 选择编号（0取消）> '), 10);
      if (k >= 1 && k <= rs.length) showResult(Sim.actAlchemy(st, rs[k - 1].id));
    }
    else if (cmd === '6') showResult(Sim.actExplore(st));
    else if (cmd === '7') showResult(Sim.actBoss(st));
    else if (cmd === '8') showResult(Sim.actHiddenBoss(st));
    else if (cmd === '9') {
      const m = Sim.marketList(st);
      console.log(' 丹药：' + m.pills.map((p, i) => `${i + 1}${p.name}(${p.price})`).join(' '));
      console.log(' 灵草：' + m.herbs.slice(0, 20).map((h, i) => `${h.name}(${h.price})`).join(' '));
      const k = await ask(' 买丹药编号 / h草药编号（0返回）> ');
      if (/^h\d+$/.test(k)) { const h = m.herbs[parseInt(k.slice(1), 10) - 1]; if (h) showResult(Sim.buy(st, 'herb', h.id)); }
      else if (/^\d+$/.test(k) && +k > 0) { const p = m.pills[+k - 1]; if (p) showResult(Sim.buy(st, 'pill', p.id, '中')); }
    }
    else if (cmd === '10') {
      const inv = Object.keys(st.inv).filter(k2 => k2.indexOf('DAN-') === 0);
      inv.forEach((k2, i) => console.log(`  ${i + 1}) ${k2} ×${st.inv[k2]}`));
      const k = parseInt(await ask(' 选丹药编号服用（0取消）> '), 10);
      if (k >= 1 && k <= inv.length) { const id = inv[k - 1].split('@')[0]; showResult(Sim.usePill(st, id)); }
      Sim.autoEquipBest(st); console.log(' 已自动装备最优功法/灵宝。');
    }
    else if (cmd === '11') {
      const ss = Sim.D().quests.sideQuests;
      ss.forEach((s, i) => console.log(`  ${i + 1}) ${s.title}：${Sim.nameOf(s.need[0])}×${s.need[1]} → ${s.stones}灵石 ${st.sideDone[s.id] ? '（已完成）' : ''}`));
      const k = parseInt(await ask(' 交付编号（0取消）> '), 10);
      if (k >= 1 && k <= ss.length) showResult(Sim.actSideQuest(st, ss[k - 1].id));
    }
    else if (cmd === '12') {
      const ls = Sim.unlockedLocations(st);
      ls.forEach((l, i) => console.log(`  ${i + 1}) [${Sim.D().world.planes.find(p => p.id === l.plane).name}] ${l.name}（Lv${l.lvMin}+，浓度${l.density}）${l.id === st.loc ? ' ←当前' : ''}`));
      const k = parseInt(await ask(' 前往编号（0取消）> '), 10);
      if (k >= 1 && k <= ls.length) showResult(Sim.moveTo(st, ls[k - 1].id));
    }
    else if (cmd === '13') showResult(Sim.actRest(st));
    else if (cmd === '14') showResult(Sim.breakthrough(st));
    else if (cmd === '15') {
      const q = Sim.currentQuest(st);
      console.log(q ? `【第${q.ch}章 ${q.chapterTitle} · ${q.title}】\n${q.story}\n目标：${Sim.questDone ? (q.type + ' ' + (q.target || q.loc || '') ) : ''}  奖励修为 ${q.exp}  ${Sim.rewardText(q.reward)}` : '主线已通关。');
    }
    else if (cmd === '16') { const r = Sim.autoPlay(st, { ending: 'gonglu' }); console.log(`自动通关结束：steps=${r.steps} lv=${st.lv} ending=${st.ending}`); }
    else if (cmd === '17') { fs.writeFileSync(SAVE, JSON.stringify(st), 'utf8'); console.log('已存档到 ' + SAVE); }
    else if (cmd === '19') showResult(Sim.actAbode(st));
    else if (cmd === '20') { const rs = Sim.D().fu.recipes; rs.forEach((r, i) => console.log('  ' + (i + 1) + ') ' + r.name + '：' + r.desc + ' ｜ 已有 ' + Sim.countId(st, r.fuId))); const k = parseInt(await ask(' 选符方（0取消）> '), 10); if (k >= 1 && k <= rs.length) showResult(Sim.actFuCraft(st, rs[k - 1].id)); }
    else if (cmd === '21') showResult(Sim.actWeitan(st));
    else if (cmd === '22') showResult(Sim.actSectRun(st));
    else if (cmd === '23') showResult(Sim.actSectDefend(st));
    else if (cmd === '24') showResult(Sim.actPurge(st));
    else if (cmd === '28') showResult(Sim.actWarmFurnace(st));
    else if (cmd === '25') {
      const keys = Object.keys(st.inv).filter(k => Sim.lujieYield(k.split('@')[0], k.split('@')[1]));
      if (!keys.length) { console.log('   背包里没有可炉解的物品。'); continue; }
      keys.forEach((k, i) => { const p = k.split('@'); const y = Sim.lujieYield(p[0], p[1]); console.log('   ' + (i + 1) + ') ' + Sim.nameOf(p[0]) + '（' + p[1] + '品）×' + st.inv[k] + ' → 源质+' + y.sy + (y.ash ? ' 回元灰+' + y.ash : '')); });
      const k = parseInt(await ask(' 炉解编号（0取消）> '), 10);
      if (k >= 1 && k <= keys.length) { const p = keys[k - 1].split('@'); showResult(Sim.actLujie(st, p[0], p[1])); }
    }
    else if (cmd === '26') {
      const rs = Sim.D().items_forge.recipes;
      rs.forEach((r, i) => { const c = Sim.canForge(st, r.id); console.log('   ' + (i + 1) + ') ' + Sim.nameOf(r.treasureId) + '（源质' + r.sy + ' + ' + r.materials.map(m => Sim.nameOf(m[0]) + '×' + m[1]).join('+') + ' + 灵石' + r.stones + '，需Lv' + r.minLv + '）' + (c.ok ? ' ✔可铸' : ' ✘' + c.why)); });
      const k = parseInt(await ask(' 炉铸编号（0取消）> '), 10);
      if (k >= 1 && k <= rs.length) showResult(Sim.actForge(st, rs[k - 1].id));
    }
    else if (cmd === '27') {
      const g = Sim.gardenOf(st);
      g.plots.forEach((p, i) => console.log('   第' + (i + 1) + '垄：' + (p ? Sim.nameOf(p.crop) + (p.grow > 0 ? ' 还需' + p.grow + '旬' : ' 已成熟') + ' 施灰' + p.ash + '/2' : '空')));
      console.log('   回元灰：' + Sim.D().furnace.garden.ashKinds.map(id => Sim.nameOf(id) + '×' + Sim.countId(st, id)).join(' '));
      const op = (await ask(' p播种 a撒灰 h收获（回车取消）> ')).trim();
      if (op === 'p') { const cs = Sim.D().furnace.garden.crops.filter(c => st.lv >= c.minLv); cs.forEach((c, i) => console.log('     ' + (i + 1) + ') ' + Sim.nameOf(c.id) + '（' + c.grow + '旬/' + c.yield + '株，种株 ' + Sim.countId(st, c.id) + '）')); const k = parseInt(await ask(' 作物编号> '), 10); const pi = parseInt(await ask(' 垄位 1/2> '), 10); if (cs[k - 1] && pi >= 1 && pi <= 2) showResult(Sim.actPlant(st, pi - 1, cs[k - 1].id)); }
      else if (op === 'a' || op === 'h') { const pi = parseInt(await ask(' 垄位 1/2> '), 10); if (pi >= 1 && pi <= 2) showResult(op === 'a' ? Sim.actAsh(st, pi - 1) : Sim.actHarvest(st, pi - 1)); }
    }
    else if (cmd === '18') {
      if (!st.endingReady) { console.log('尚未到终局。'); continue; }
      const k = await ask(' 选择结局：1续灯 2断梯 3共炉（需四灵+四同伴）> ');
      const em = { '1': 'xudeng', '2': 'duanti', '3': 'gonglu' };
      const r = Sim.chooseEnding(st, em[k] || 'xudeng'); if (r.msg) console.log(r.msg);
    }
  }
  rl.close();
}
main().catch(e => { console.error(e); rl.close(); });
